-- Generated from app.js (roles, curriculum) and course-lessons.js.
-- Role lessons award 20 XP (Lesson 1 decision). Course checks award 0 XP, matching course.js today.

insert into public.tracks (id, kind, name, status, position) values
  ('marketing', 'role', 'Marketing', 'live', 0),
  ('finance', 'role', 'Finance', 'live', 1),
  ('project', 'role', 'Project Management', 'live', 2),
  ('sales', 'role', 'Sales', 'coming_soon', 3),
  ('hr', 'role', 'HR', 'coming_soon', 4),
  ('course-1', 'course', 'AI Fundamentals & Responsible Use', 'live', 5),
  ('course-2', 'course', 'Prompt Engineering & Communicating with AI', 'live', 6),
  ('course-3', 'course', 'AI for Everyday Productivity', 'live', 7),
  ('course-4', 'course', 'AI Research & Document Intelligence', 'live', 8);

insert into public.lessons (id, track_id, position, title, xp_reward) values
  ('marketing-1', 'marketing', 0, 'Campaign briefs', 20),
  ('marketing-2', 'marketing', 1, 'Customer insights', 20),
  ('marketing-3', 'marketing', 2, 'Copy review', 20),
  ('finance-1', 'finance', 0, 'Variance analysis', 20),
  ('finance-2', 'finance', 1, 'Reporting summaries', 20),
  ('finance-3', 'finance', 2, 'Source checks', 20),
  ('project-1', 'project', 0, 'Action logs', 20),
  ('project-2', 'project', 1, 'Status updates', 20),
  ('project-3', 'project', 2, 'Risk registers', 20),
  ('course-1-1', 'course-1', 0, 'Introduction to AI', 0),
  ('course-1-2', 'course-1', 1, 'How AI Works', 0),
  ('course-1-3', 'course-1', 2, 'Capabilities and Limitations', 0),
  ('course-1-4', 'course-1', 3, 'AI Safety, Privacy and Responsible Use', 0),
  ('course-1-5', 'course-1', 4, 'AI Ecosystem Introduction', 0),
  ('course-2-1', 'course-2', 0, 'Prompting Basics', 0),
  ('course-2-2', 'course-2', 1, 'Anatomy of an Effective Prompt', 0),
  ('course-2-3', 'course-2', 2, 'Advanced Prompting Techniques', 0),
  ('course-2-4', 'course-2', 3, 'Prompting Across Applications', 0),
  ('course-2-5', 'course-2', 4, 'Prompt Discovery and Evaluation', 0),
  ('course-2-6', 'course-2', 5, 'Reusable Prompt Systems', 0),
  ('course-3-1', 'course-3', 0, 'Your AI Personal Assistant', 0),
  ('course-3-2', 'course-3', 1, 'Communication and Office Work', 0),
  ('course-3-3', 'course-3', 2, 'Planning and Organisation', 0),
  ('course-3-4', 'course-3', 3, 'Everyday Problem-Solving', 0),
  ('course-3-5', 'course-3', 4, 'Specialised Productivity Tools', 0),
  ('course-3-6', 'course-3', 5, 'Measuring Productivity', 0),
  ('course-4-1', 'course-4', 0, 'AI-Powered Research', 0),
  ('course-4-2', 'course-4', 1, 'Academic and Scientific Research', 0),
  ('course-4-3', 'course-4', 2, 'Documents and Files', 0),
  ('course-4-4', 'course-4', 3, 'AI Data Analysis', 0),
  ('course-4-5', 'course-4', 4, 'Knowledge Management and Extraction', 0);

-- Starter prompts for the Prompt Vault (same rows as migration 20261217090000).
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

-- Answer keys for submit_attempt (function from migration 20261217120000).
select public.set_answer_keys();
