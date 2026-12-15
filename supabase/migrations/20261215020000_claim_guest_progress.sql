-- Guest-to-account progress migration (ticket #17).
-- Called once by a signed-in user with the guest id and the localStorage
-- `dgit-playbook` object. Nothing the browser sends is trusted as-is:
-- XP is recalculated from real lessons, hearts and streak are capped, and a
-- guest session can be claimed only once.

create function public.json_int(v jsonb, lo int, hi int) returns int
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number'
              then greatest(lo, least(hi, floor((v #>> '{}')::numeric)))::int
              else lo end;
$$;

create function public.my_stats() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('xp', xp, 'hearts', hearts, 'streak', streak, 'last_active_day', last_active_day)
  from public.user_stats where user_id = auth.uid();
$$;

create function public.claim_guest_progress(guest_id uuid, progress jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user      uuid := auth.uid();
  v_guest     public.guest_sessions;
  v_completed jsonb;
  v_courses   jsonb;
  v_added     int;
  v_xp        int;
  v_streak    int;
  v_hearts    int;
  v_last      date;
  v_role      text;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;
  if jsonb_typeof(progress) is distinct from 'object' then
    raise exception 'invalid_payload';
  end if;

  -- Lock the guest row so two simultaneous calls cannot both claim it.
  select * into v_guest from public.guest_sessions g where g.id = guest_id for update;
  if not found then
    raise exception 'invalid_payload';
  end if;
  if v_guest.claimed_by is not null then
    return jsonb_build_object('migrated', false, 'lessons_added', 0, 'xp_awarded', 0, 'stats', public.my_stats());
  end if;

  v_completed := case when jsonb_typeof(progress -> 'completed') = 'object' then progress -> 'completed' else '{}' end;
  v_courses   := case when jsonb_typeof(progress -> 'courseModuleProgress') = 'object' then progress -> 'courseModuleProgress' else '{}' end;

  -- Completed lessons: role tracks use the track id as key; courses use a
  -- 0-based course index ("0" = course-1). Values are lesson positions.
  with guest_positions as (
    select c.key as track_id, p.pos
    from jsonb_each(v_completed) c
    cross join lateral jsonb_array_elements_text(
      case when jsonb_typeof(c.value) = 'array' then c.value else '[]' end) p(pos)
    union all
    select 'course-' || (c.key::int + 1), p.pos
    from jsonb_each(v_courses) c
    cross join lateral jsonb_array_elements_text(
      case when jsonb_typeof(c.value) = 'array' then c.value else '[]' end) p(pos)
    where c.key ~ '^[0-9]{1,3}$'
  ),
  claimed as (
    select distinct l.id, l.xp_reward
    from guest_positions g
    join public.lessons l on l.track_id = g.track_id
                         and g.pos ~ '^[0-9]{1,3}$'
                         and l.position = g.pos::int
  ),
  inserted as (
    insert into public.lesson_completions (user_id, lesson_id)
    select v_user, id from claimed
    on conflict do nothing
    returning lesson_id
  ),
  awarded as (
    insert into public.xp_events (user_id, amount, reason, lesson_id)
    select v_user, c.xp_reward, 'guest_migration', c.id
    from claimed c join inserted i on i.lesson_id = c.id
    where c.xp_reward > 0
    returning amount
  )
  select (select count(*) from inserted), coalesce((select sum(amount) from awarded), 0)
  into v_added, v_xp;

  -- Streak can't be longer than the guest session has existed.
  v_streak := least(public.json_int(progress -> 'streak', 0, 3650),
                    (current_date - v_guest.created_at::date) + 1);
  v_hearts := public.json_int(progress -> 'hearts', 0, 5);

  -- lastDay is written by app.js as Y-M-D without zero padding.
  begin
    if progress ->> 'lastDay' ~ '^[0-9]{4}-[0-9]{1,2}-[0-9]{1,2}$' then
      v_last := least(to_date(progress ->> 'lastDay', 'YYYY-MM-DD'), current_date + 1);
      if v_last < v_guest.created_at::date - 1 then
        v_last := null;
      end if;
    end if;
  exception when others then
    v_last := null;
  end;
  if v_last is null then
    v_streak := 0;
  end if;

  update public.user_stats s set
    xp              = s.xp + v_xp,
    hearts          = greatest(s.hearts, v_hearts),
    streak          = case when v_last >= coalesce(s.last_active_day, v_last) then greatest(s.streak, v_streak) else s.streak end,
    last_active_day = greatest(s.last_active_day, v_last),
    updated_at      = now()
  where s.user_id = v_user;

  -- Onboarding choices fill only what the account hasn't set yet.
  v_role := progress ->> 'role';
  update public.profiles p set
    track_id       = coalesce(p.track_id, (select t.id from public.tracks t where t.id = v_role and t.kind = 'role' and t.status = 'live')),
    ai_level       = coalesce(p.ai_level, case when progress ->> 'level' in ('New to AI', 'Use it sometimes', 'Use it regularly') then progress ->> 'level' end),
    daily_goal_min = coalesce(p.daily_goal_min, case when progress -> 'goal' in ('5', '10') then (progress ->> 'goal')::int end)
  where p.id = v_user;

  -- Vault: up to 100 prompts, 1-4000 characters, skipping ones already saved.
  insert into public.vault_prompts (user_id, track_id, body)
  select v_user,
         (select t.id from public.tracks t where t.id = v_role),
         body
  from (
    select distinct on (btrim(v.body)) btrim(v.body) as body, v.n
    from jsonb_array_elements_text(
           case when jsonb_typeof(progress -> 'vault') = 'array' then progress -> 'vault' else '[]' end
         ) with ordinality v(body, n)
    where char_length(btrim(v.body)) between 1 and 4000
    order by btrim(v.body), v.n
  ) prompts
  where not exists (select 1 from public.vault_prompts e where e.user_id = v_user and e.body = prompts.body)
  order by prompts.n desc
  limit 100;

  update public.guest_sessions g set claimed_by = v_user, claimed_at = now() where g.id = guest_id;

  return jsonb_build_object('migrated', true, 'lessons_added', v_added, 'xp_awarded', v_xp, 'stats', public.my_stats());
end $$;

revoke execute on function public.claim_guest_progress(uuid, jsonb), public.my_stats(), public.json_int(jsonb, int, int) from public, anon;
grant execute on function public.claim_guest_progress(uuid, jsonb), public.my_stats() to authenticated;
