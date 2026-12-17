# DGIT API contract

Draft 1, 2026-12-15. Owner: tickets #2 (schema) and #3 (contract).
Schema: `supabase/migrations/` (run in filename order). Seed: `supabase/seed.sql`.

The front-end talks to Supabase with `supabase-js`. Content and your own rows are read directly from tables, and access rules limit each user to their own data. Anything that changes XP, hearts, streak or completions goes through a server function (`rpc`) or Edge Function, never a direct table write.

**Status:** ✅ works with the schema as written · 🔨 agreed shape, still to build (ticket in brackets).

## Conventions

- **Auth:** supabase-js sends the user's token automatically. Guests use the anon key.
- **IDs:** track ids are `marketing`, `finance`, `project`, `sales`, `hr`, `course-1`…`course-4`. Lesson ids are `<track>-<n>` with n from 1, so `marketing-1`, `course-2-6`. `lessons.position` is the 0-based index the current front-end uses.
- **Times:** ISO 8601 UTC. Days for streaks: the user's local date, sent by the client as `YYYY-MM-DD`.
- **Errors:** every call returns `{ data, error }`. Server functions raise these `error.message` codes:

| Code | Meaning |
|---|---|
| `not_authenticated` | Call needs a signed-in user |
| `unknown_lesson` | Lesson id not in `lessons` |
| `no_hearts` | Hearts are 0; one comes back every 4 hours |
| `invalid_payload` | Body failed validation |
| `not_gradable` | Lesson isn't AI-graded (only live role-track lessons are) |
| `too_fast` | Less than 5 seconds since this learner's last grading |
| `daily_limit` | This learner used today's 20 gradings (UTC day) |
| `busy` | The whole site used today's 500 gradings |
| `grader_unavailable` | The AI failed or timed out; no heart lost, not counted against the learner's day |

Limits live in the `app_settings` table (`select * from app_settings`) and can be changed without code.

## Shared shapes

```jsonc
// Stats: returned after anything that changes progress.
// next_heart_at is null when hearts are full.
{ "xp": 40, "hearts": 4, "streak": 2, "last_active_day": "2026-12-15", "next_heart_at": "2026-12-15T14:00:00+00:00" }

// Lesson
{ "id": "finance-1", "track_id": "finance", "position": 0, "title": "Variance analysis", "xp_reward": 20 }
```

## 1. Guests

### Start a guest session ✅
First visit, when localStorage has no `guestId`. Store the result as `dgit-playbook.guestId`.
```js
const { data: guestId } = await supabase.rpc('start_guest_session')   // "3f6c…uuid"
```
Guest progress stays in localStorage (`dgit-playbook`) until sign-up.

## 2. Sign-in [#16]

Built in `account.js`: a Sign in / Sign out button in the header, and the "Save your +20 XP & streak" panel after Lesson 1. Google needs its client ID and secret in `supabase/.env` before it works.

### Google ✅
```js
await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/learn.html' } })
```
### Email (magic link) ✅
```js
await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/learn.html' } })
```
### Session ✅
```js
const { data: { session } } = await supabase.auth.getSession()   // null = guest
supabase.auth.onAuthStateChange((event, session) => { /* SIGNED_IN → run migration (section 7) */ })
await supabase.auth.signOut()
```
A new account automatically gets a `profiles` row (name from Google, or empty for email sign-ups) and a `user_stats` row (0 XP, 5 hearts, 0 streak).

## 3. Me

### Stats only ✅
```js
await supabase.rpc('my_stats')   // Stats; also adds any hearts earned since the last refill
```

### Read profile and stats ✅
```js
await supabase.from('profiles').select('*, user_stats(*)').single()
```
```jsonc
{ "id": "uuid", "display_name": "Ana", "avatar": "https://…", "track_id": "marketing",
  "ai_level": "New to AI", "daily_goal_min": 5, "created_at": "…",
  "user_stats": { "xp": 20, "hearts": 5, "streak": 1, "last_active_day": "2026-12-15", … } }
```

### Welcome step and profile edits ✅
`onboarded_at` is null until the user finishes the one-time welcome panel after their first sign-in (`account.js`). Only these columns can change:

| Column | Allowed values |
|---|---|
| `display_name` | 1–40 characters, not blank. Shown on the leaderboard. Pre-filled from Google; never taken from an email address |
| `avatar` | `fox`, `panda`, `owl`, `bee`, `lion`, `octopus` |
| `track_id` | A role track: `marketing`, `finance`, `project` (`sales`, `hr` once live) |
| `ai_level` | `New to AI`, `Use it sometimes`, `Use it regularly` |
| `daily_goal_min` | `5` or `10` |
| `onboarded_at` | Set once when the welcome panel is saved |

```js
await supabase.from('profiles').update({ display_name: 'Sam', avatar: 'owl', track_id: 'finance',
  ai_level: 'Use it sometimes', daily_goal_min: 10, onboarded_at: new Date().toISOString() }).eq('id', user.id)
```

## 4. Content

### Tracks with their lessons ✅
```js
await supabase.from('tracks').select('*, lessons(id, position, title, xp_reward)').order('position')
```
`status: "coming_soon"` tracks (Sales, HR) have no lessons. Show them as teaser cards.

### Completed lessons ✅
```js
await supabase.from('lesson_completions').select('lesson_id, completed_at')
```

## 5. Lessons and attempts

### Submit a multiple-choice answer ✅
```js
await supabase.rpc('submit_attempt', { lesson_id: 'marketing-1', kind: 'multiple_choice', answer: { choice: 1 }, local_day: '2026-12-15' })
```
```jsonc
{ "correct": true, "xp_awarded": 20, "lesson_completed": true, "stats": { …Stats } }
```
The server checks the answer against `lesson_answer_keys` (browsers can't read that table). A wrong answer in a role lesson costs one heart; reviews of completed lessons and course checks cost nothing. XP is awarded only the first time a lesson is completed. Limit: 30 answers a minute (`too_fast`). Errors: `not_authenticated`, `invalid_payload` (kind must be `multiple_choice`, `choice` a number), `unknown_lesson`, `not_gradable` (no answer key). From the site, `dgitAccount.answered(lessonId, choice)` calls this for signed-in learners. A `prompt_debugger` kind can be added once that question type (#18) has answer keys.

### Grade a prompt (sandbox) ✅ [#21, #23]
Edge Function `grade-prompt` (`supabase/functions/grade-prompt/`). Signed-in learners only. The AI key stays on the server. From the site, use the helper in `account.js`, which also updates the browser's XP, hearts and completed lessons:
```js
const result = await dgitAccount.gradePrompt('finance-2', prompt)   // or:
await supabase.functions.invoke('grade-prompt', { body: { lesson_id: 'finance-2', prompt: '…', local_day: '2026-12-16' } })
```
`prompt`: 1–2,000 characters. `local_day`: the learner's date, `YYYY-MM-DD`, used for streaks (ignored if more than a day from the server's date).

```jsonc
// 200: graded
{ "score": 74, "passed": true,
  "feedback": { "strengths": ["You name the audience."], "improvements": ["Ask it to cite the source table."], "grader": "gemini:<model>" },
  "xp_awarded": 20, "lesson_completed": true, "stats": { …Stats } }

// 4xx/5xx: refused or failed (see the error codes above)
{ "error": { "code": "too_fast", "message": "Wait a few seconds before trying again." } }
// grader_unavailable also includes "stats"
```

Rules:
- **Pass** is 70 or more. The first pass of a lesson completes it, awards its XP and counts toward the streak. Passing again awards nothing.
- **Fail** (under 70) costs a heart. At 0 hearts grading is refused, before any AI call.
- **Order of checks**, all before the AI is called: signed in → lesson exists and is gradable → prompt length → hearts → 5 seconds since the last grading → 20 per learner per day → 500 for the site per day.
- **Rubric:** a lesson can set its own task and criteria in `lessons.content`: `{ "grading": { "task": "…", "criteria": ["…", "…"] } }`. Otherwise the grader uses the lesson title and the default criteria: specific task, context, output format, verification, on task.
- **Grader:** set by the `GRADER_PROVIDER` secret: `gemini` (needs `GEMINI_API_KEY` and `GEMINI_MODEL`) or `simulated`, a free rule-based stand-in for development.

## 6. Prompt Vault ✅

```js
// List own prompts plus starter prompts (user_id null)
await supabase.from('vault_prompts').select('*').order('starred', { ascending: false }).order('updated_at', { ascending: false })
// Search
await supabase.from('vault_prompts').select('*').ilike('body', `%${term}%`)
// Save (body 1–4000 chars, title ≤ 120)
await supabase.from('vault_prompts').insert({ user_id: user.id, track_id: 'marketing', title: 'Launch email', body })
// Edit: a body change records a new version automatically
await supabase.from('vault_prompts').update({ body, starred: true }).eq('id', id)
// Delete
await supabase.from('vault_prompts').delete().eq('id', id)
// Version history
await supabase.from('vault_prompt_versions').select('version, body, created_at').eq('prompt_id', id).order('version', { ascending: false })
```
Starter prompts (`user_id` null) can be read and copied but not edited: 2 per live role track, for example `.is('user_id', null).eq('track_id', 'finance')`. [#29]
- **Limits:** 500 prompts per learner (the 501st insert is refused with a row-level security error, HTTP 403); the latest 50 versions of each prompt are kept.
- Starring works on your own prompts. To star a starter prompt, save a copy first.

## 7. Guest-to-account migration ✅ [#17]

Call once after `SIGNED_IN` when localStorage holds guest progress. Safe to repeat.
```js
await supabase.rpc('claim_guest_progress', { guest_id, progress: JSON.parse(localStorage.getItem('dgit-playbook')) })
```
`progress` is the localStorage object as the site stores it today:
```jsonc
{ "role": "marketing", "level": "New to AI", "goal": 5, "xp": 20, "hearts": 4, "streak": 1, "lastDay": "2026-12-15",
  "completed": { "marketing": [0] },            // lesson positions per role track
  "courseModuleProgress": { "0": [0, 1] },      // lesson positions per course (index 0 = course-1)
  "vault": ["prompt text", "…"] }
```
The server:
1. Ignores the guest's `xp` number and recalculates XP from the completed lessons' `xp_reward`.
2. Ignores unknown lessons, caps hearts at 5, and caps streak at the number of days since the guest session was created.
3. Merges with any progress the account already has: lessons are combined, and the higher hearts and streak win.
4. Copies vault prompts, skipping duplicates.
5. Marks the guest session claimed, all in one transaction. A second call, or a call for a guest another account already claimed, returns `migrated: false` and the caller's current stats.
Hearts follow the same rule as streak: the higher value wins, so a new account (5 hearts) keeps 5.

```jsonc
{ "migrated": true, "lessons_added": 1, "xp_awarded": 20, "stats": { …Stats } }
```
The client then clears `completed`, `courseModuleProgress`, `xp`, `hearts`, `streak` and `vault` from localStorage and reads stats from the server.

## 8. Leaderboard ✅

Weekly XP, reset each Monday (UTC). Shows only display name (`Learner` until one is chosen), avatar and track; `is_me` marks the caller's row. `p_track` ranks within one track; `p_limit` is 1–100, default 50.
```js
await supabase.rpc('get_leaderboard')
await supabase.rpc('get_leaderboard', { p_track: 'finance', p_limit: 20 })
```
```jsonc
[{ "rank": 1, "display_name": "Ana", "avatar": null, "track_id": "marketing", "xp": 60, "is_me": true }]
```

## 9. Trophies ✅ [#34]

Awarded by the database whenever progress changes (lesson completed, XP or streak changed, sandbox scored), so no call is needed to earn one. The catalogue is the `trophies` table; add or change trophies with SQL, no code change. Rules: `lessons` completed, total `xp`, current `streak`, role `tracks` fully completed, best `sandbox_score`.
```js
await supabase.rpc('my_trophies')   // signed in: every trophy, earned_at null if not earned yet
await supabase.from('trophies').select('*').order('position')   // anyone: the catalogue
```
```jsonc
[{ "id": "first-lesson", "name": "First steps", "description": "Complete your first lesson.", "icon": "👣", "earned_at": "2026-12-17T10:00:00Z" }]
```

## 10. Funnel analytics ✅ [#36]

Guests send two events; sign-up is recorded by the database when the account is created. Each guest counts once per event, and unknown events or guest ids are silently ignored. Only `role` is kept from `p_props`. No email, IP address, browser details or prompt text is stored, and browsers can't read the events.
```js
await supabase.rpc('log_event', { p_name: 'role_picked', p_guest_id: guestId, p_props: { role: 'finance' } })
await supabase.rpc('log_event', { p_name: 'lesson1_completed', p_guest_id: guestId })
```
The team reads the weekly funnel in the SQL editor: `select * from analytics_funnel;` (role picked → Lesson 1 complete → signed up, plus sign-ups that came from a guest).

## 11. Data retention [#37]

A nightly job (`apply_retention`, 03:00 UTC) deletes unclaimed guest sessions older than 90 days, with their events, and clears learners' prompt text from `attempts` after 90 days. Scores, feedback and XP are kept.

## 12. Profile page and account deletion

`profile.html` shows the signed-in learner's profile, stats, track and course progress, trophies, weekly rank, recent XP and AI feedback history, all read with the calls above. Deleting an account:
```js
await supabase.functions.invoke('delete-account', { body: { confirm: 'DELETE' } })   // → { "deleted": true }
```
Edge Function `delete-account`: signed-in only; removes the learner's profile photos from Storage, deletes the auth user, and the database deletes everything they own.

Profile photos: the site crops the picture to a 256×256 WebP (which drops EXIF/GPS), uploads it to the public `avatars` bucket at `<user id>/<timestamp>.webp`, then saves the public URL:
```js
await supabase.storage.from('avatars').upload(`${user.id}/${Date.now()}.webp`, blob, { contentType: 'image/webp' })
await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
```
Storage rules let a learner write and delete only inside their own folder (512 KB, images only). `profiles.avatar_url` must point at their own folder in this bucket, so a profile can't load outside images. `get_leaderboard` returns `avatar_url` too.

## Open questions

1. Should course checks award XP? They award 0 today (`course.js`), so the seed sets `xp_reward = 0` for course lessons.
2. ~~Hearts refill~~ Decided: one heart every 4 hours, up to 5.
3. ~~Who owns `grade-prompt` and `submit_attempt`?~~ Both built (Zak).
4. ~~Lessons finished after signing in are saved only in the browser.~~ Fixed: `submit_attempt` saves them on the server.
