-- One-time welcome step after first sign-in: display name, avatar, track,
-- AI level and daily goal. Names are never taken from email addresses, because
-- the leaderboard is public.

alter table public.profiles add column onboarded_at timestamptz;

-- Avatars are picked from a fixed set (the "Your fighter" picker).
update public.profiles
set avatar = null
where avatar is not null and avatar not in ('fox', 'panda', 'owl', 'bee', 'lion', 'octopus');
alter table public.profiles
  add constraint profiles_avatar_choice check (avatar in ('fox', 'panda', 'owl', 'bee', 'lion', 'octopus'));

-- Remove names that were copied from email addresses before this change.
update public.profiles p
set display_name = null
from auth.users u
where u.id = p.id and p.onboarded_at is null and p.display_name = split_part(u.email, '@', 1);

update public.profiles set display_name = nullif(btrim(display_name), '');
alter table public.profiles
  add constraint profiles_display_name_not_blank check (char_length(btrim(display_name)) between 1 and 40);

-- A learner's track must be a role track, not a course.
alter table public.profiles
  add constraint profiles_track_is_role check (track_id in ('marketing', 'finance', 'project', 'sales', 'hr'));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Google gives a real name; email sign-ups choose one in the welcome step.
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(btrim(new.raw_user_meta_data ->> 'full_name'), 40), ''));
  insert into public.user_stats (user_id) values (new.id);
  return new;
end $$;

create or replace function public.get_leaderboard(p_track text default null, p_limit int default 50)
returns table (rank bigint, display_name text, avatar text, track_id text, xp int, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by sum(e.amount) desc),
         coalesce(p.display_name, 'Learner'),
         p.avatar,
         p.track_id,
         sum(e.amount)::int,
         coalesce(p.id = auth.uid(), false)
  from public.xp_events e
  join public.profiles p on p.id = e.user_id
  where e.created_at >= date_trunc('week', now())
    and (p_track is null or p.track_id = p_track)
  group by p.id
  order by 1
  limit least(greatest(p_limit, 1), 100);
$$;

grant update (onboarded_at) on public.profiles to authenticated;
