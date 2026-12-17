-- Prompt Vault (ticket #29): starter prompts and size limits.
-- Save, star and version history already work through the vault tables (see docs/api-contract.md §6).

-- Two starter prompts per live role track. user_id null = visible to everyone, editable by no one.
-- Fixed ids so this can run again without duplicates. Tracks come from seed.sql, so on a
-- fresh local database this inserts nothing and seed.sql adds the same rows afterwards.
insert into public.vault_prompts (id, user_id, track_id, title, body)
select v.id::uuid, null, v.track_id, v.title, v.body
from (values
  ('5a2e0000-0000-4000-8000-000000000001', 'marketing', 'Launch email',
   'Draft a launch email for returning customers about [product]. Use a warm tone, stay under 120 words, include one clear call to action, and flag any claim that needs evidence.'),
  ('5a2e0000-0000-4000-8000-000000000002', 'marketing', 'Customer feedback themes',
   'Here are [number] customer comments about [product]. Group them into up to five themes, give each theme a one-line summary and a count, and quote one comment per theme word for word. Do not invent comments.'),
  ('5a2e0000-0000-4000-8000-000000000003', 'finance', 'Budget variance summary',
   'Summarize the three largest budget variances in this table. For each, show the budget and actual figures from the table, the difference, and one question to ask the budget owner. Do not estimate figures that are not in the table.'),
  ('5a2e0000-0000-4000-8000-000000000004', 'finance', 'Report in plain words',
   'Rewrite this finance report summary for a non-finance manager. Keep every number exactly as written, explain any term a manager might not know in one short sentence, and stay under 200 words.'),
  ('5a2e0000-0000-4000-8000-000000000005', 'project', 'Meeting notes to action log',
   'Turn these meeting notes into an action log with columns: action, owner, due date, status. Mark any missing owner or date as "unassigned". List open decisions separately at the end.'),
  ('5a2e0000-0000-4000-8000-000000000006', 'project', 'Weekly status update',
   'Write a weekly status update for [project] from these notes. Use three headings: done this week, next week, risks and blockers. Keep it under 150 words and mark anything you are unsure of with [check].')
) v(id, track_id, title, body)
join public.tracks t on t.id = v.track_id
on conflict (id) do nothing;

-- A learner can keep up to 500 prompts. Table owners (the server functions, such as
-- the guest claim) are not limited by this rule; browsers inserting directly are.
drop policy "add own prompts" on public.vault_prompts;
create policy "add own prompts" on public.vault_prompts
  for insert with check (
    user_id = auth.uid()
    and (select count(*) from public.vault_prompts p where p.user_id = auth.uid()) < 500
  );

-- Keep the latest 50 versions of each prompt so endless edits can't fill the database.
create or replace function public.append_vault_version() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_version int;
begin
  if tg_op = 'UPDATE' and new.body is not distinct from old.body then
    return null;
  end if;
  select coalesce(max(version), 0) + 1 into v_version
  from public.vault_prompt_versions where prompt_id = new.id;
  insert into public.vault_prompt_versions (prompt_id, version, body) values (new.id, v_version, new.body);
  delete from public.vault_prompt_versions where prompt_id = new.id and version <= v_version - 50;
  return null;
end $$;
revoke execute on function public.append_vault_version() from public, anon, authenticated;
