-- Database smoke tests, run in CI after all migrations and seed.sql. Any failed check stops the run.
\set ON_ERROR_STOP 1
insert into auth.users (id, raw_user_meta_data) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '{"full_name":"Ann"}'),
  ('bbbbbbbb-0000-0000-0000-000000000002', '{}');

-- Content and starter prompts are seeded.
do $$ begin
  assert (select count(*) from public.lessons) = 31, 'lessons seeded';
  assert (select count(*) from public.vault_prompts where user_id is null) = 6, 'starter prompts seeded';
  assert (select count(*) from public.lesson_answer_keys) = 31, 'answer keys seeded';
  assert (select count(*) from public.analytics_events where name = 'signed_up') = 2, 'sign-ups recorded';
end $$;

-- Signed-out visitors can't call server functions or read private tables.
set role anon;
do $$ begin
  begin perform public.submit_attempt('marketing-1', 'multiple_choice', '{"choice":1}'); raise exception 'anon submit_attempt allowed';
  exception when insufficient_privilege then null; end;
  begin perform public.finish_grading(1, 100, '{}'); raise exception 'anon finish_grading allowed';
  exception when insufficient_privilege then null; end;
  begin perform * from public.analytics_events; raise exception 'anon read analytics';
  exception when insufficient_privilege then null; end;
  begin perform * from public.lesson_answer_keys; raise exception 'anon read answer keys';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- A learner answers: wrong costs a heart, right completes the lesson once and earns a trophy.
set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
do $$
declare r jsonb;
begin
  r := public.submit_attempt('marketing-1', 'multiple_choice', '{"choice":0}');
  assert (r ->> 'correct')::boolean = false and (r -> 'stats' ->> 'hearts')::int = 4, 'wrong answer costs a heart';
  r := public.submit_attempt('marketing-1', 'multiple_choice', '{"choice":1}');
  assert (r ->> 'xp_awarded')::int = 20 and (r ->> 'lesson_completed')::boolean, 'right answer awards 20 XP';
  r := public.submit_attempt('marketing-1', 'multiple_choice', '{"choice":1}');
  assert (r ->> 'xp_awarded')::int = 0, 'XP only once';
  assert exists (select 1 from public.my_trophies() where id = 'first-lesson' and earned_at is not null), 'first-lesson trophy';
  begin perform public.submit_attempt('marketing-1', 'multiple_choice', '{"choice":"x"}'); raise exception 'bad payload accepted';
  exception when raise_exception then assert sqlerrm = 'invalid_payload', sqlerrm; end;
  begin insert into public.user_trophies values ('aaaaaaaa-0000-0000-0000-000000000001', 'xp-500'); raise exception 'self-awarded trophy';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- Grading: a pass of 85 awards XP through the server function.
set role authenticated;
select public.begin_grading('marketing-2', 'Draft a launch email for returning customers.') is not null as began;
reset role;
set role service_role;
do $$ begin
  assert (public.finish_grading((select max(id) from public.attempts where kind = 'sandbox'), 85, '{}') ->> 'passed')::boolean, 'grading pass';
end $$;
reset role;

-- Deleting an account removes everything the learner owns, including a claimed guest session.
insert into public.guest_sessions (claimed_by, claimed_at) values ('aaaaaaaa-0000-0000-0000-000000000001', now());
delete from auth.users where id = 'aaaaaaaa-0000-0000-0000-000000000001';
do $$ begin
  assert not exists (select 1 from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001'), 'profile deleted';
  assert not exists (select 1 from public.attempts where user_id = 'aaaaaaaa-0000-0000-0000-000000000001'), 'attempts deleted';
  assert not exists (select 1 from public.guest_sessions where claimed_by = 'aaaaaaaa-0000-0000-0000-000000000001'), 'guest session deleted';
  assert exists (select 1 from public.profiles where id = 'bbbbbbbb-0000-0000-0000-000000000002'), 'other learners kept';
end $$;
\echo 'All database smoke tests passed'
