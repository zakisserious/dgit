// grade-prompt Edge Function. Settings (Supabase secrets):
//   GRADER_PROVIDER        gemini (default) or simulated
//   GEMINI_API_KEY         required for gemini
//   GEMINI_MODEL           model id, e.g. gemini-3.5-flash-lite
//   GEMINI_THINKING_LEVEL  optional: MINIMAL, LOW, MEDIUM or HIGH
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
import { geminiGrader } from './gemini.ts';
import { type Grader, simulatedGrader } from './grader.ts';
import { createHandler } from './handler.ts';

const env = (name: string) => Deno.env.get(name) ?? '';

// Prefer the new key format; fall back to the legacy keys.
function projectKey(newName: string, legacyName: string): string {
  try {
    const key = JSON.parse(env(newName) || '{}').default;
    if (key) return key;
  } catch {
    // Not set or not JSON: use the legacy key.
  }
  return env(legacyName);
}

const url = env('SUPABASE_URL');
const publishableKey = projectKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
const secretKey = projectKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };
const server = createClient(url, secretKey, noSession);

function chooseGrader(): Grader {
  if (env('GRADER_PROVIDER') === 'simulated') return simulatedGrader;
  const apiKey = env('GEMINI_API_KEY');
  const model = env('GEMINI_MODEL');
  if (!apiKey || !model) {
    return () => Promise.reject(new Error('GEMINI_API_KEY and GEMINI_MODEL must be set'));
  }
  return geminiGrader(apiKey, model, env('GEMINI_THINKING_LEVEL') || undefined);
}

Deno.serve(createHandler({
  // Runs as the learner, so the database knows who is asking.
  begin: (authorization, lessonId, prompt) =>
    createClient(url, publishableKey, { ...noSession, global: { headers: { Authorization: authorization } } })
      .rpc('begin_grading', { p_lesson_id: lessonId, p_prompt: prompt }),
  finish: (attemptId, grade, localDay) =>
    server.rpc('finish_grading', {
      p_attempt_id: attemptId,
      p_score: grade?.score ?? null,
      p_feedback: grade ? { strengths: grade.strengths, improvements: grade.improvements, grader: grade.grader } : null,
      p_local_day: localDay,
    }),
  grade: chooseGrader(),
}));
