# DGIT security review (#37)

Reviewed 2026-12-17: database migrations, the `grade-prompt` Edge Function, `account.js` and the git history. The checks were run against the live Supabase project (DGIT) as a signed-out visitor.

## Result

No open high-risk issues. Two issues found in the review are fixed (below). Four items need a decision or a later change.

## What was checked

| Area | Check | Result |
|---|---|---|
| Keys | Git history searched for secret keys, service-role keys and Google API keys | None found. `supabaseenv.txt` and `supabase/.env` have never been committed and are git-ignored |
| Keys | The website holds only the publishable key; AI keys live only in Supabase secrets | OK |
| Keys | The Edge Function never sends the AI key or the learner's prompt to logs | OK (`handler.ts` logs error messages only) |
| Database | Signed-out calls to every server-only function (`finish_grading`, `award_trophies`, `stats_for`, `refresh_hearts`, `setting`, `json_int`, `claim_guest_progress`, `begin_grading`, `my_trophies`, `my_stats`) | All refused (permission denied) |
| Database | Signed-out reads of private tables (`attempts`, `profiles`, `user_stats`, `guest_sessions`, `xp_events`, `user_trophies`) | Empty because of row-level security; `analytics_events` and `analytics_funnel` are refused outright |
| Database | Learners writing XP, hearts, streaks, completions, attempts or trophies directly | Refused; these change only through server functions (tested locally) |
| Database | Learners editing starter prompts or other people's prompts | Refused (tested locally) |
| Auth | Sign-in by Google or an email link; email confirmation on; one email per address per 60 s | OK |
| Grading | Not signed in → 401 before any AI call (checked live); hearts, 5 s gap, 20 per learner per day and 500 per site per day are checked before the AI is called | OK |
| Grading | Prompt injection: the learner's prompt is wrapped and the grader is told to treat it as data; scores are clamped to 0–100 and lists are trimmed | OK |
| Front end | Names, prompts and feedback are inserted as text, never as HTML; profile fields are escaped | OK |
| Leaderboard | Shows only display name, avatar, track and weekly XP | OK |

## Fixed in this review

1. **Unlimited guest sessions and vault growth.** Anyone can create guest ids, so a script could slowly fill the database. Fix: a nightly job deletes unclaimed guest sessions older than 90 days (migration `20261217090300_retention.sql`). The vault is capped at 500 prompts per learner and 50 versions per prompt (`20261217090000_vault_starters.sql`). Funnel events count once per guest.
2. **Prompt text kept forever.** What learners type may include work details. Fix: the nightly job clears prompt text from `attempts` after 90 days, keeping scores and feedback.

## Needs a decision or a later change

1. **Gemini free tier.** Google may use free-tier prompts to improve its products, and its terms require the paid tier for users in the UK, EEA or Switzerland. Use the free tier only with test prompts, and switch to a paid key before the pilot (#40). Grading currently runs in `simulated` mode, so no prompt goes to any AI provider.
2. ~~**Account deletion.**~~ Done: learners can delete their account on the profile page (`delete-account` Edge Function). This also fixed a bug where deleting any user who had signed up through the site failed, because of the guest-session rule.
3. **Two-step login (MFA)** is off by choice; see the README for how to turn it on.
4. **CORS.** `grade-prompt` accepts requests from any website. It still needs a signed-in learner's token, so this is low risk. Limit it to the production domain once that is chosen (#39).

## Display names

Names are free text (1–40 characters) and appear on the public leaderboard. There is no moderation yet. If an offensive name appears, set it to null in the `profiles` table; the leaderboard then shows "Learner".
