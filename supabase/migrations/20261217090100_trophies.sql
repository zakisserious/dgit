-- Trophies and achievements (ticket #34).
-- The catalogue is data: add or change trophies with an insert/update, no code change.
-- Trophies are awarded by the database whenever progress changes, so every path
-- (grading, guest claim, future lesson functions) awards them the same way.

create table public.trophies (
  id          text primary key,
  name        text not null,
  description text not null,
  icon        text not null default '🏆',
  rule        text not null check (rule in ('lessons', 'xp', 'streak', 'tracks', 'sandbox_score')),
  threshold   int  not null check (threshold > 0),
  position    int  not null
);

create table public.user_trophies (
  user_id    uuid not null references public.profiles on delete cascade,
  trophy_id  text not null references public.trophies on delete cascade,
  earned_at  timestamptz not null default now(),
  primary key (user_id, trophy_id)
);

-- rule meanings:
--   lessons        lessons completed (any track)
--   xp             total XP
--   streak         current streak in days
--   tracks         role tracks with every lesson completed
--   sandbox_score  best AI-graded sandbox score
insert into public.trophies (id, name, description, icon, rule, threshold, position) values
  ('first-lesson',  'First steps',      'Complete your first lesson.',                  '👣', 'lessons',       1,   0),
  ('five-lessons',  'Getting the hang', 'Complete 5 lessons.',                          '📚', 'lessons',       5,   1),
  ('xp-100',        'Century',          'Earn 100 XP.',                                 '💯', 'xp',            100, 2),
  ('xp-500',        'Power user',       'Earn 500 XP.',                                 '⚡', 'xp',            500, 3),
  ('streak-3',      'On a roll',        'Practise 3 days in a row.',                    '🔥', 'streak',        3,   4),
  ('streak-7',      'Week strong',      'Practise 7 days in a row.',                    '📅', 'streak',        7,   5),
  ('sharp-prompt',  'Sharp prompt',     'Score 90 or more on an AI-graded challenge.',  '🎯', 'sandbox_score', 90,  6),
  ('track-done',    'Track complete',   'Finish every lesson in a role track.',         '🏁', 'tracks',        1,   7)
on conflict (id) do nothing;

create function public.award_trophies(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_lessons int;
  v_xp      int;
  v_streak  int;
  v_tracks  int;
  v_best    int;
begin
  select count(*) into v_lessons from public.lesson_completions where user_id = p_user;
  select coalesce(max(xp), 0), coalesce(max(streak), 0) into v_xp, v_streak
  from public.user_stats where user_id = p_user;
  select coalesce(max(score), 0) into v_best
  from public.attempts where user_id = p_user and kind = 'sandbox' and score is not null;
  select count(*) into v_tracks
  from public.tracks t
  where t.kind = 'role' and t.status = 'live'
    and exists (select 1 from public.lessons l where l.track_id = t.id)
    and not exists (
      select 1 from public.lessons l
      where l.track_id = t.id
        and not exists (select 1 from public.lesson_completions c where c.user_id = p_user and c.lesson_id = l.id));

  insert into public.user_trophies (user_id, trophy_id)
  select p_user, t.id
  from public.trophies t
  where case t.rule
          when 'lessons'       then v_lessons
          when 'xp'            then v_xp
          when 'streak'        then v_streak
          when 'tracks'        then v_tracks
          when 'sandbox_score' then v_best
        end >= t.threshold
  on conflict do nothing;
end $$;

create function public.award_trophies_trigger() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.award_trophies(new.user_id);
  return null;
end $$;

create trigger trophies_on_completion after insert on public.lesson_completions
  for each row execute function public.award_trophies_trigger();
create trigger trophies_on_stats after update of xp, streak on public.user_stats
  for each row execute function public.award_trophies_trigger();
create trigger trophies_on_score after update of score on public.attempts
  for each row when (new.score is not null) execute function public.award_trophies_trigger();

-- Every trophy with the learner's earned date (null = not yet earned), for the profile screen (#33).
create function public.my_trophies()
returns table (id text, name text, description text, icon text, earned_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select t.id, t.name, t.description, t.icon, u.earned_at
  from public.trophies t
  left join public.user_trophies u on u.trophy_id = t.id and u.user_id = auth.uid()
  where auth.uid() is not null
  order by t.position;
$$;

alter table public.trophies      enable row level security;
alter table public.user_trophies enable row level security;
create policy "trophies are public"  on public.trophies      for select using (true);
create policy "read own trophies"    on public.user_trophies for select using (user_id = auth.uid());

revoke insert, update, delete, truncate on public.trophies, public.user_trophies from anon, authenticated;
revoke execute on function public.award_trophies(uuid), public.award_trophies_trigger(), public.my_trophies() from public, anon;
revoke execute on function public.award_trophies(uuid), public.award_trophies_trigger() from authenticated;
grant execute on function public.my_trophies() to authenticated;

-- Award anything existing learners have already earned.
select public.award_trophies(id) from public.profiles;
