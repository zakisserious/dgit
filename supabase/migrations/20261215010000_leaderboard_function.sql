-- Replace the leaderboard view with a function. Views have no row-level security,
-- so Supabase lists them as "Unrestricted". The function returns only public
-- columns and flags the caller's own row.

drop view if exists public.leaderboard_weekly;

create function public.get_leaderboard(p_track text default null, p_limit int default 50)
returns table (rank bigint, display_name text, avatar text, track_id text, xp int, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by sum(e.amount) desc),
         p.display_name,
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

revoke execute on function public.get_leaderboard(text, int) from public;
grant execute on function public.get_leaderboard(text, int) to anon, authenticated;
