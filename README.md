# DGIT — Don't Get It Twisted

A gamified site for learning practical AI skills for your job. Pick a role track (Marketing, Finance or Project Management), work through short lessons, earn XP and streaks, and save prompts to your vault. Four self-paced courses cover AI fundamentals, prompting, productivity and research.

It's a static site (HTML, CSS and plain JavaScript, no build step) with [Supabase](https://supabase.com) for accounts and data.

## Run it locally

```
python3 -m http.server 8000
```

Open http://localhost:8000. Use port 8000: sign-in links only return to `http://localhost:8000`.

Visitors start as guests, with progress saved in the browser. After Lesson 1 they're offered sign-in (Google or email link). Signing in moves their guest progress to the account and shows a one-time welcome step for name, avatar and learning setup.

## Project layout

| Path | What it is |
|---|---|
| `index.html`, `tracks.html`, `start.html`, `learn.html`, `practice.html`, `course.html` | Pages |
| `app.js` | Site logic: tracks, lessons, XP, hearts, streaks, vault |
| `course.js`, `course-lessons.js`, `course-guide.js` | The four courses |
| `account.js` | Sign-in, welcome step, guest progress sync |
| `supabase-config.js` | Supabase project URL and publishable key (public values) |
| `vendor/` | Supabase JavaScript library |
| `supabase/migrations/` | Database schema, in order |
| `supabase/seed.sql` | Tracks and lessons |
| `supabase/config.jsonc` | Auth settings (site URL, redirects, Google sign-in) |
| `docs/api-contract.md` | API contract: every call, payload and error code |

## Supabase

You need the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) and access to the DGIT project.

```
supabase login
supabase link --project-ref bubgpdqcvjebspinmhzq
```

**Database changes:** create a migration, preview it, then apply it.

```
supabase migration new <name>
supabase db push --dry-run --remote
supabase db push --remote --yes
```

**Auth settings:** edit `supabase/config.jsonc`, then run `supabase config push --yes`. This overwrites the project's dashboard settings.

**Two-step login for users** (authenticator apps) is off, because the site has no screen for it yet. If you build one, set `enroll_enabled` and `verify_enabled` to `true` under `auth.mfa.totp` in `supabase/config.jsonc` and push the config.

**Secrets:** Google sign-in reads `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` from `supabase/.env`. That file is git-ignored; never commit it or put the Supabase secret key in the site.

**Your own copy:** to run the database locally instead (needs Docker), run `supabase start`, then `supabase db reset` to apply the migrations and `seed.sql`.

## Known gap

Lessons finished after signing in are saved only in the browser until `submit_attempt` is built. See the open questions at the end of `docs/api-contract.md`.
