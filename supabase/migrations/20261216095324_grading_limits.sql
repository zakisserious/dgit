-- AI grading limits (ticket #23) and grading records (ticket #21).
-- Every check runs in begin_grading, before the grade-prompt function calls the
-- AI, so a blocked request costs nothing. Results are saved by finish_grading,
-- which only the server (secret key) may call.

-- Settings --------------------------------------------------------------

create table public.app_settings (
  key         text primary key,
  value       int  not null check (value >= 0),
  description text not null
);

insert into public.app_settings (key, value, description) values
  ('max_hearts',             5,    'Hearts a learner can hold'),
  ('heart_refill_hours',     4,    'Hours to regain one heart'),
  ('pass_score',             70,   'AI grade (0-100) needed to pass a lesson'),
  ('grade_daily_per_user',   20,   'AI gradings per learner per day (UTC)'),
  ('grade_min_seconds',      5,    'Minimum seconds between one learner''s gradings'),
  ('grade_daily_site',       500,  'AI gradings for the whole site per day (UTC)'),
  ('grade_prompt_max_chars', 2000, 'Longest prompt accepted for grading');

alter table public.app_settings enable row level security;
create policy "settings are public" on public.app_settings for select using (true);
revoke insert, update, delete, truncate on public.app_settings from anon, authenticated;

create function public.setting(p_key text) returns int
language sql stable security definer set search_path = '' as $$
  select value from public.app_settings where key = p_key;
$$;

-- Hearts ----------------------------------------------------------------

-- Adds the hearts earned since the last refill. While hearts are full the
-- timer stays at "now", so the first lost heart starts a fresh countdown.
create function public.refresh_hearts(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_max    int := public.setting('max_hearts');
  v_period interval := make_interval(hours => public.setting('heart_refill_hours'));
  v_stats  public.user_stats;
  v_gained int;
begin
  select * into v_stats from public.user_stats where user_id = p_user for update;
  if not found then
    return;
  end if;
  if v_stats.hearts >= v_max then
    update public.user_stats set hearts_refilled_at = now() where user_id = p_user;
    return;
  end if;
  v_gained := floor(extract(epoch from now() - v_stats.hearts_refilled_at) / extract(epoch from v_period));
  if v_gained > 0 then
    update public.user_stats set
      hearts = least(v_max, v_stats.hearts + v_gained),
      hearts_refilled_at = case when v_stats.hearts + v_gained >= v_max then now()
                                else v_stats.hearts_refilled_at + v_period * v_gained end,
      updated_at = now()
    where user_id = p_user;
  end if;
end $$;

create function public.stats_for(p_user uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.refresh_hearts(p_user);
  return (
    select jsonb_build_object(
      'xp', s.xp,
      'hearts', s.hearts,
      'streak', s.streak,
      'last_active_day', s.last_active_day,
      'next_heart_at', case when s.hearts < public.setting('max_hearts')
                            then s.hearts_refilled_at + make_interval(hours => public.setting('heart_refill_hours')) end)
    from public.user_stats s where s.user_id = p_user);
end $$;

-- my_stats now refills hearts and says when the next heart arrives.
create or replace function public.my_stats() returns jsonb
language sql volatile security definer set search_path = '' as $$
  select public.stats_for(auth.uid());
$$;

-- Grading ---------------------------------------------------------------

-- Called by grade-prompt as the signed-in learner. Checks every limit, then
-- records a pending attempt and returns what the grader needs.
create function public.begin_grading(p_lesson_id text, p_prompt text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user   uuid := auth.uid();
  v_lesson public.lessons;
  v_track  public.tracks;
  v_hearts int;
  v_last   timestamptz;
  v_count  int;
  v_id     bigint;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_lesson from public.lessons where id = p_lesson_id;
  if not found then
    raise exception 'unknown_lesson';
  end if;
  select * into v_track from public.tracks where id = v_lesson.track_id;
  if v_track.kind <> 'role' or v_track.status <> 'live' then
    raise exception 'not_gradable';
  end if;
  if char_length(btrim(coalesce(p_prompt, ''))) = 0
     or char_length(p_prompt) > public.setting('grade_prompt_max_chars') then
    raise exception 'invalid_payload';
  end if;

  -- Locking the learner's stats row makes their requests run one at a time.
  perform public.refresh_hearts(v_user);
  select hearts into v_hearts from public.user_stats where user_id = v_user for update;
  if v_hearts is null then
    raise exception 'not_authenticated';
  end if;
  if v_hearts <= 0 then
    raise exception 'no_hearts';
  end if;

  select max(created_at) into v_last
  from public.attempts where user_id = v_user and kind = 'sandbox';
  if v_last > now() - make_interval(secs => public.setting('grade_min_seconds')) then
    raise exception 'too_fast';
  end if;

  -- Gradings that failed on the AI side don't use up the learner's day.
  select count(*) into v_count
  from public.attempts
  where user_id = v_user and kind = 'sandbox' and created_at >= date_trunc('day', now())
    and (feedback ->> 'error') is distinct from 'grader_unavailable';
  if v_count >= public.setting('grade_daily_per_user') then
    raise exception 'daily_limit';
  end if;

  perform pg_advisory_xact_lock(hashtext('dgit_grading_site_cap'));
  select count(*) into v_count
  from public.attempts where kind = 'sandbox' and created_at >= date_trunc('day', now());
  if v_count >= public.setting('grade_daily_site') then
    raise exception 'busy';
  end if;

  insert into public.attempts (user_id, lesson_id, kind, answer)
  values (v_user, p_lesson_id, 'sandbox', jsonb_build_object('prompt', p_prompt))
  returning id into v_id;

  return jsonb_build_object(
    'attempt_id', v_id,
    'track', v_track.name,
    'lesson_title', v_lesson.title,
    'task', v_lesson.content #>> '{grading,task}',
    'criteria', v_lesson.content #> '{grading,criteria}');
end $$;

-- Called by grade-prompt with the secret key once the AI has answered.
-- A null score means the AI failed: the attempt is marked and no heart is lost.
create function public.finish_grading(p_attempt_id bigint, p_score int, p_feedback jsonb, p_local_day date default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_attempt   public.attempts;
  v_score     int;
  v_passed    boolean;
  v_reward    int := 0;
  v_completed boolean := false;
  v_day       date := case when p_local_day between current_date - 1 and current_date + 1
                           then p_local_day else current_date end;
begin
  select * into v_attempt from public.attempts where id = p_attempt_id and kind = 'sandbox' for update;
  if not found then
    raise exception 'unknown_attempt';
  end if;

  if v_attempt.score is not null or v_attempt.feedback is not null then
    return jsonb_build_object('score', v_attempt.score, 'passed', v_attempt.correct, 'feedback', v_attempt.feedback,
                              'xp_awarded', 0, 'lesson_completed', false, 'stats', public.stats_for(v_attempt.user_id));
  end if;

  if p_score is null then
    update public.attempts set feedback = jsonb_build_object('error', 'grader_unavailable') where id = v_attempt.id;
    return jsonb_build_object('error', 'grader_unavailable', 'stats', public.stats_for(v_attempt.user_id));
  end if;

  v_score  := least(greatest(p_score, 0), 100);
  v_passed := v_score >= public.setting('pass_score');
  update public.attempts
  set score = v_score, correct = v_passed, feedback = coalesce(p_feedback, '{}')
  where id = v_attempt.id;

  perform public.refresh_hearts(v_attempt.user_id);
  if v_passed then
    insert into public.lesson_completions (user_id, lesson_id)
    values (v_attempt.user_id, v_attempt.lesson_id)
    on conflict do nothing;
    v_completed := found;
    if v_completed then
      select xp_reward into v_reward from public.lessons where id = v_attempt.lesson_id;
      if v_reward > 0 then
        insert into public.xp_events (user_id, amount, reason, lesson_id)
        values (v_attempt.user_id, v_reward, 'lesson_complete', v_attempt.lesson_id);
      end if;
      update public.user_stats set
        xp = xp + v_reward,
        streak = case when last_active_day >= v_day then streak
                      when last_active_day = v_day - 1 then streak + 1
                      else 1 end,
        last_active_day = greatest(last_active_day, v_day),
        updated_at = now()
      where user_id = v_attempt.user_id;
    end if;
  else
    update public.user_stats set hearts = greatest(hearts - 1, 0), updated_at = now()
    where user_id = v_attempt.user_id;
  end if;

  return jsonb_build_object('score', v_score, 'passed', v_passed, 'feedback', coalesce(p_feedback, '{}'),
                            'xp_awarded', v_reward, 'lesson_completed', v_completed,
                            'stats', public.stats_for(v_attempt.user_id));
end $$;

-- Access ----------------------------------------------------------------

revoke execute on function
  public.setting(text), public.refresh_hearts(uuid), public.stats_for(uuid),
  public.begin_grading(text, text), public.finish_grading(bigint, int, jsonb, date)
from public, anon, authenticated;

grant execute on function public.begin_grading(text, text) to authenticated;
grant execute on function public.finish_grading(bigint, int, jsonb, date) to service_role;
