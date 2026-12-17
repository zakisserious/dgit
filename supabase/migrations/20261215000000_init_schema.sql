-- DGIT schema (ticket #2).
-- Clients may read content and their own rows. XP, hearts, streaks, completions
-- and attempts change only through server functions, so the browser cannot award itself XP.

-- Content ---------------------------------------------------------------

create table public.tracks (
  id       text primary key,                                   -- 'marketing', 'course-1'
  kind     text not null check (kind in ('role', 'course')),
  name     text not null,
  status   text not null default 'live' check (status in ('live', 'coming_soon')),
  position int  not null
);

-- Lesson ids are stable: '<track>-<n>', n starting at 1.
-- position is the 0-based index the front-end uses today (app.js `completed`, course.js `courseModuleProgress`).
create table public.lessons (
  id        text primary key,
  track_id  text not null references public.tracks on delete cascade,
  position  int  not null check (position >= 0),
  title     text not null,
  xp_reward int  not null default 20 check (xp_reward >= 0),
  content   jsonb not null default '{}',
  unique (track_id, position)
);

-- People ----------------------------------------------------------------

create table public.profiles (
  id             uuid primary key references auth.users on delete cascade,
  display_name   text check (char_length(display_name) <= 40),
  avatar         text,
  track_id       text references public.tracks,
  ai_level       text check (ai_level in ('New to AI', 'Use it sometimes', 'Use it regularly')),
  daily_goal_min int  check (daily_goal_min in (5, 10)),
  created_at     timestamptz not null default now()
);

create table public.user_stats (
  user_id            uuid primary key references public.profiles on delete cascade,
  xp                 int  not null default 0 check (xp >= 0),       -- running total of xp_events
  hearts             int  not null default 5 check (hearts between 0 and 5),
  hearts_refilled_at timestamptz not null default now(),
  streak             int  not null default 0 check (streak >= 0),
  last_active_day    date,
  updated_at         timestamptz not null default now()
);

-- Guest ids are created on first visit and stored in localStorage. Progress stays
-- in the browser until sign-up; claimed_by makes the migration (#17) one-time only.
create table public.guest_sessions (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  claimed_by uuid references auth.users on delete set null,
  claimed_at timestamptz,
  check ((claimed_by is null) = (claimed_at is null))
);

-- Progress --------------------------------------------------------------

create table public.lesson_completions (
  user_id      uuid not null references public.profiles on delete cascade,
  lesson_id    text not null references public.lessons on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.attempts (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles on delete cascade,
  lesson_id  text not null references public.lessons on delete cascade,
  kind       text not null check (kind in ('multiple_choice', 'prompt_debugger', 'sandbox')),
  answer     jsonb not null,                  -- {"choice": 1} or {"prompt": "..."}
  correct    boolean,
  score      int check (score between 0 and 100),
  feedback   jsonb,                           -- {"strengths": [...], "improvements": [...]}
  created_at timestamptz not null default now()
);
create index attempts_user_recent on public.attempts (user_id, created_at desc);

-- Every XP change is logged here; user_stats.xp is the running total.
create table public.xp_events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles on delete cascade,
  amount     int  not null,
  reason     text not null check (reason in ('lesson_complete', 'guest_migration', 'challenge', 'adjustment')),
  lesson_id  text references public.lessons on delete set null,
  created_at timestamptz not null default now()
);
create index xp_events_recent on public.xp_events (created_at, user_id);

-- Prompt Vault ----------------------------------------------------------

-- user_id null = starter prompt visible to everyone (2 per track, seeded by content).
create table public.vault_prompts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles on delete cascade,
  track_id   text references public.tracks on delete set null,
  title      text not null default '' check (char_length(title) <= 120),
  body       text not null check (char_length(body) between 1 and 4000),
  starred    boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index vault_prompts_owner on public.vault_prompts (user_id, updated_at desc);

create table public.vault_prompt_versions (
  prompt_id  uuid not null references public.vault_prompts on delete cascade,
  version    int  not null,
  body       text not null,
  created_at timestamptz not null default now(),
  primary key (prompt_id, version)
);

-- Record a version whenever a prompt is created or its body changes.
create function public.touch_vault_prompt() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.body is not distinct from old.body then
    return new;
  end if;
  new.updated_at := now();
  return new;
end $$;

create function public.append_vault_version() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.body is not distinct from old.body then
    return null;
  end if;
  insert into public.vault_prompt_versions (prompt_id, version, body)
  select new.id, coalesce(max(version), 0) + 1, new.body
  from public.vault_prompt_versions where prompt_id = new.id;
  return null;
end $$;

create trigger vault_touch before update on public.vault_prompts
  for each row execute function public.touch_vault_prompt();
create trigger vault_version after insert or update on public.vault_prompts
  for each row execute function public.append_vault_version();

-- Leaderboard -----------------------------------------------------------

-- Exposes only display name, avatar, track and weekly XP. Runs with the owner's
-- rights so it can rank everyone while the underlying tables stay private.
create view public.leaderboard_weekly as
select p.id as user_id,
       p.display_name,
       p.avatar,
       p.track_id,
       sum(e.amount)::int as xp,
       rank() over (order by sum(e.amount) desc) as rank
from public.xp_events e
join public.profiles p on p.id = e.user_id
where e.created_at >= date_trunc('week', now())
group by p.id;

-- New accounts ----------------------------------------------------------

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, avatar)
  values (new.id,
          left(coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)), 40),
          new.raw_user_meta_data ->> 'avatar_url');
  insert into public.user_stats (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Guest ids -------------------------------------------------------------

create function public.start_guest_session() returns uuid
language sql security definer set search_path = '' as $$
  insert into public.guest_sessions default values returning id;
$$;

-- Access rules ----------------------------------------------------------

alter table public.tracks                enable row level security;
alter table public.lessons               enable row level security;
alter table public.profiles              enable row level security;
alter table public.user_stats            enable row level security;
alter table public.guest_sessions        enable row level security;
alter table public.lesson_completions    enable row level security;
alter table public.attempts              enable row level security;
alter table public.xp_events             enable row level security;
alter table public.vault_prompts         enable row level security;
alter table public.vault_prompt_versions enable row level security;

create policy "content is public" on public.tracks  for select using (true);
create policy "content is public" on public.lessons for select using (true);

create policy "read own profile"   on public.profiles for select using (id = auth.uid());
create policy "update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "read own stats"       on public.user_stats         for select using (user_id = auth.uid());
create policy "read own completions" on public.lesson_completions for select using (user_id = auth.uid());
create policy "read own attempts"    on public.attempts           for select using (user_id = auth.uid());
create policy "read own xp"          on public.xp_events          for select using (user_id = auth.uid());
-- guest_sessions: no policies; reached only through start_guest_session and the #17 function.

create policy "read own and starter prompts" on public.vault_prompts
  for select using (user_id = auth.uid() or user_id is null);
create policy "add own prompts" on public.vault_prompts
  for insert with check (user_id = auth.uid());
create policy "edit own prompts" on public.vault_prompts
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own prompts" on public.vault_prompts
  for delete using (user_id = auth.uid());
create policy "read versions of visible prompts" on public.vault_prompt_versions
  for select using (exists (select 1 from public.vault_prompts p
                            where p.id = prompt_id and (p.user_id = auth.uid() or p.user_id is null)));

-- Profiles: users may change only these columns.
revoke update on public.profiles from anon, authenticated;
grant update (display_name, avatar, track_id, ai_level, daily_goal_min) on public.profiles to authenticated;

grant select on public.leaderboard_weekly to anon, authenticated;
revoke execute on function public.start_guest_session() from public;
grant execute on function public.start_guest_session() to anon, authenticated;
revoke execute on function public.handle_new_user(), public.touch_vault_prompt(), public.append_vault_version() from public, anon, authenticated;

-- Server-owned tables: clients read (where a policy allows) but never write.
revoke insert, update, delete, truncate on
  public.tracks, public.lessons, public.user_stats, public.guest_sessions,
  public.lesson_completions, public.attempts, public.xp_events, public.vault_prompt_versions
from anon, authenticated;
