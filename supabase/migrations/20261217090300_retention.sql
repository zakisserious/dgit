-- Data retention (security review, ticket #37).
-- 1. Guest ids are free to create, so unclaimed ones older than 90 days are deleted
--    (with their funnel events) to stop spam from filling the database.
-- 2. Learners' prompt text in attempts is cleared after 90 days. Scores, feedback
--    and XP are kept; only what the learner typed is removed.

create function public.apply_retention() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_guests  int;
  v_prompts int;
begin
  delete from public.guest_sessions
  where claimed_by is null and created_at < now() - interval '90 days';
  get diagnostics v_guests = row_count;

  update public.attempts set answer = '{}'
  where answer <> '{}' and created_at < now() - interval '90 days';
  get diagnostics v_prompts = row_count;

  return jsonb_build_object('guests_deleted', v_guests, 'prompts_cleared', v_prompts);
end $$;
revoke execute on function public.apply_retention() from public, anon, authenticated;
grant execute on function public.apply_retention() to service_role;

-- Run it every night at 03:00 UTC where pg_cron is available (it is on Supabase).
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('dgit-retention', '0 3 * * *', 'select public.apply_retention()');
  end if;
end $$;
