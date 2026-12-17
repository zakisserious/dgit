-- Funnel analytics (ticket #36): role pick -> Lesson 1 complete -> sign-up.
-- Privacy: no IP address, browser details, email or prompt text is stored. Events are tied
-- to the random guest id (or the account id for sign-up), and each person counts once per event.

create table public.analytics_events (
  id         bigint generated always as identity primary key,
  name       text not null check (name in ('role_picked', 'lesson1_completed', 'signed_up')),
  guest_id   uuid references public.guest_sessions on delete cascade,
  user_id    uuid references public.profiles on delete cascade,
  props      jsonb not null default '{}',
  created_at timestamptz not null default now(),
  check (guest_id is not null or user_id is not null)
);
-- One row per person per event: the first time counts, repeats are ignored.
create unique index analytics_once_per_guest on public.analytics_events (name, guest_id) where guest_id is not null;
create unique index analytics_once_per_user  on public.analytics_events (name, user_id)  where guest_id is null;
create index analytics_recent on public.analytics_events (created_at);

alter table public.analytics_events enable row level security;  -- no policies: browsers can't read it
revoke all on public.analytics_events from anon, authenticated;

-- Called by the browser. Unknown events, unknown guest ids and extra properties are dropped.
create function public.log_event(p_name text, p_guest_id uuid, p_props jsonb default '{}')
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_role text := case when jsonb_typeof(p_props) = 'object' then p_props ->> 'role' end;
begin
  if p_name not in ('role_picked', 'lesson1_completed') then
    return;  -- signed_up is recorded by the database itself
  end if;
  if not exists (select 1 from public.guest_sessions g where g.id = p_guest_id) then
    return;
  end if;
  insert into public.analytics_events (name, guest_id, props)
  values (p_name, p_guest_id,
          case when v_role in (select t.id from public.tracks t where t.kind = 'role')
               then jsonb_build_object('role', v_role) else '{}' end)
  on conflict do nothing;
end $$;

-- Sign-up is recorded when the account's profile is created.
create function public.log_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.analytics_events (name, user_id) values ('signed_up', new.id) on conflict do nothing;
  return null;
end $$;
create trigger analytics_signup after insert on public.profiles
  for each row execute function public.log_signup();

-- Weekly funnel for the team: run `select * from analytics_funnel;` in the SQL editor.
-- Guests who signed up are matched through guest_sessions.claimed_by (set by the guest claim, #17).
create view public.analytics_funnel with (security_invoker = true) as
select date_trunc('week', e.created_at)::date as week,
       count(*) filter (where e.name = 'role_picked')       as role_picked,
       count(*) filter (where e.name = 'lesson1_completed') as lesson1_completed,
       count(*) filter (where e.name = 'signed_up')         as signed_up,
       count(*) filter (where e.name = 'signed_up'
                          and exists (select 1 from public.guest_sessions g where g.claimed_by = e.user_id)) as signed_up_from_guest
from public.analytics_events e
group by 1
order by 1 desc;
revoke all on public.analytics_funnel from anon, authenticated;

revoke execute on function public.log_event(text, uuid, jsonb), public.log_signup() from public, anon, authenticated;
grant execute on function public.log_event(text, uuid, jsonb) to anon, authenticated;
