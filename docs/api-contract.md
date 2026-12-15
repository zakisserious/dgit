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
| `no_hearts` | Hearts are 0; wait for the daily refill |
| `invalid_payload` | Body failed validation |

## Shared shapes

```jsonc
// Stats: returned after anything that changes progress
{ "xp": 40, "hearts": 4, "streak": 2, "last_active_day": "2026-12-15" }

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
await supabase.rpc('my_stats')   // { xp, hearts, streak, last_active_day }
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

### Submit a multiple-choice or debugger answer 🔨 [lesson owner]
```js
await supabase.rpc('submit_attempt', { lesson_id: 'marketing-1', kind: 'multiple_choice', answer: { choice: 1 }, local_day: '2026-12-15' })
```
```jsonc
{ "correct": true, "xp_awarded": 20, "lesson_completed": true, "stats": { …Stats } }
```
A wrong answer costs one heart (`xp_awarded: 0`). XP is awarded only the first time a lesson is completed.

### Grade a prompt (sandbox) 🔨 [AI grading owner]
Edge Function, so the AI key stays on the server.
```js
await supabase.functions.invoke('grade-prompt', { body: { lesson_id: 'finance-2', prompt: '…', local_day: '2026-12-15' } })
```
```jsonc
{ "score": 74, "passed": true,
  "feedback": { "strengths": ["Names the audience"], "improvements": ["Ask it to cite the source table"] },
  "xp_awarded": 20, "lesson_completed": true, "stats": { …Stats } }
```
Each grading call costs a heart when it fails, which caps AI spend per user.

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
Starter prompts can be read and copied but not edited.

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

## Open questions

1. Should course checks award XP? They award 0 today (`course.js`), so the seed sets `xp_reward = 0` for course lessons.
2. Hearts refill: once a day at midnight local time, or one heart every few hours?
3. Who owns `submit_attempt` and `grade-prompt`? They're defined here so the front-end can start, but they aren't in tickets #2, #3, #16 or #17.
4. Until `submit_attempt` exists, lessons finished after signing in are saved only in that browser, and signing out clears them. Sign-in uploads guest progress once (section 7) and copies the account's progress into the browser.
