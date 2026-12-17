-- submit_attempt: multiple-choice answers from signed-in learners (contract §5).
-- Closes the known gap: lessons finished after signing in now save XP, streak, hearts and
-- completions on the server, so the leaderboard and trophies update for every lesson.

-- Answer keys live in their own table, which browsers can't read (no policies, no grants).
-- They match the questions in app.js (`checks`, same for every role track) and
-- course-lessons.js (`answer`). 0-based choice index.
create table public.lesson_answer_keys (
  lesson_id text primary key references public.lessons on delete cascade,
  answer    int  not null check (answer >= 0)
);
alter table public.lesson_answer_keys enable row level security;
revoke all on public.lesson_answer_keys from anon, authenticated;

-- Fills the keys for lessons that exist. seed.sql calls it again after loading lessons locally.
create function public.set_answer_keys() returns void
language sql security definer set search_path = '' as $$
  insert into public.lesson_answer_keys (lesson_id, answer)
  select k.id, k.answer
  from (values
    ('marketing-1', 1), ('marketing-2', 0), ('marketing-3', 2),
    ('finance-1', 1),   ('finance-2', 0),   ('finance-3', 2),
    ('project-1', 1),   ('project-2', 0),   ('project-3', 2),
    ('course-1-1', 2), ('course-1-2', 0), ('course-1-3', 1), ('course-1-4', 2), ('course-1-5', 0),
    ('course-2-1', 0), ('course-2-2', 1), ('course-2-3', 2), ('course-2-4', 0), ('course-2-5', 1), ('course-2-6', 2),
    ('course-3-1', 0), ('course-3-2', 1), ('course-3-3', 2), ('course-3-4', 0), ('course-3-5', 1), ('course-3-6', 2),
    ('course-4-1', 0), ('course-4-2', 1), ('course-4-3', 2), ('course-4-4', 0), ('course-4-5', 1)
  ) k(id, answer)
  join public.lessons l on l.id = k.id
  on conflict (lesson_id) do update set answer = excluded.answer;
$$;
revoke execute on function public.set_answer_keys() from public, anon, authenticated;
select public.set_answer_keys();

create function public.submit_attempt(lesson_id text, kind text, answer jsonb, local_day date default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user      uuid := auth.uid();
  v_lesson    public.lessons;
  v_track     public.tracks;
  v_choice    int;
  v_key       int;
  v_correct   boolean;
  v_reward    int := 0;
  v_completed boolean := false;
  v_already   boolean;
  v_day       date := case when submit_attempt.local_day between current_date - 1 and current_date + 1
                           then submit_attempt.local_day else current_date end;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;
  if submit_attempt.kind is distinct from 'multiple_choice' or jsonb_typeof(submit_attempt.answer) is distinct from 'object' then
    raise exception 'invalid_payload';
  end if;
  select * into v_lesson from public.lessons l where l.id = submit_attempt.lesson_id;
  if not found then
    raise exception 'unknown_lesson';
  end if;
  select k.answer into v_key from public.lesson_answer_keys k where k.lesson_id = v_lesson.id;
  if v_key is null then
    raise exception 'not_gradable';
  end if;
  if jsonb_typeof(submit_attempt.answer -> 'choice') is distinct from 'number' then
    raise exception 'invalid_payload';
  end if;
  v_choice := public.json_int(submit_attempt.answer -> 'choice', 0, 20);
  if v_choice is null then
    raise exception 'invalid_payload';
  end if;

  perform public.refresh_hearts(v_user);
  perform 1 from public.user_stats s where s.user_id = v_user for update;
  if (select count(*) from public.attempts a
      where a.user_id = v_user and a.created_at > now() - interval '1 minute') >= 30 then
    raise exception 'too_fast';
  end if;

  select * into v_track from public.tracks t where t.id = v_lesson.track_id;
  v_correct := v_choice = v_key;
  v_already := exists (select 1 from public.lesson_completions c where c.user_id = v_user and c.lesson_id = v_lesson.id);
  insert into public.attempts (user_id, lesson_id, kind, answer, correct)
  values (v_user, v_lesson.id, 'multiple_choice', jsonb_build_object('choice', v_choice), v_correct);

  if v_correct and not v_already then
    insert into public.lesson_completions (user_id, lesson_id) values (v_user, v_lesson.id);
    v_completed := true;
    v_reward := v_lesson.xp_reward;
    if v_reward > 0 then
      insert into public.xp_events (user_id, amount, reason, lesson_id)
      values (v_user, v_reward, 'lesson_complete', v_lesson.id);
    end if;
    update public.user_stats s set
      xp = s.xp + v_reward,
      streak = case when s.last_active_day >= v_day then s.streak
                    when s.last_active_day = v_day - 1 then s.streak + 1
                    else 1 end,
      last_active_day = greatest(s.last_active_day, v_day),
      updated_at = now()
    where s.user_id = v_user;
  elsif not v_correct and not v_already and v_track.kind = 'role' then
    -- Same rule as the site: a wrong answer in a role lesson costs a heart; reviews and courses don't.
    update public.user_stats s set hearts = greatest(s.hearts - 1, 0), updated_at = now()
    where s.user_id = v_user;
  end if;

  return jsonb_build_object('correct', v_correct, 'xp_awarded', v_reward,
                            'lesson_completed', v_completed, 'stats', public.stats_for(v_user));
end $$;
revoke execute on function public.submit_attempt(text, text, jsonb, date) from public, anon;
grant execute on function public.submit_attempt(text, text, jsonb, date) to authenticated;
