// Request flow for grade-prompt (tickets #21 and #23):
// 1. begin_grading, as the learner, checks sign-in, hearts and every limit.
// 2. The grader calls the AI. Nothing is spent if step 1 refused.
// 3. finish_grading, with the secret key, saves the score and awards XP or takes a heart.
import type { Grade, Grader } from './grader.ts';

type DbError = { message?: string; code?: string; status?: number } | null;
type DbResult<T> = { data: T | null; error: DbError };

export type Begin = {
  attempt_id: number;
  track: string;
  lesson_title: string;
  task: string | null;
  criteria: unknown;
};

export type Deps = {
  begin: (authorization: string, lessonId: string, prompt: string) => PromiseLike<DbResult<Begin>>;
  finish: (attemptId: number, grade: Grade | null, localDay: string | null) => PromiseLike<DbResult<Record<string, unknown>>>;
  grade: Grader;
  log?: (message: string, detail?: unknown) => void;
};

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const errors: Record<string, [number, string]> = {
  not_authenticated: [401, 'Sign in to get your prompt graded.'],
  unknown_lesson: [404, 'That lesson doesn’t exist.'],
  not_gradable: [400, 'This lesson isn’t graded by AI.'],
  invalid_payload: [400, 'Send a lesson_id and a prompt within the length limit.'],
  no_hearts: [403, 'You’re out of hearts. They refill over time.'],
  too_fast: [429, 'Wait a few seconds before trying again.'],
  daily_limit: [429, 'You’ve reached today’s grading limit. Try again tomorrow.'],
  busy: [503, 'Grading is busy right now. Try again later.'],
  grader_unavailable: [503, 'Grading isn’t available right now. You haven’t lost a heart.'],
  server_error: [500, 'Something went wrong. Try again.'],
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const fail = (code: string, extra: Record<string, unknown> = {}) => {
  const [status, message] = errors[code] ?? errors.server_error;
  return json({ error: { code, message }, ...extra }, status);
};

// Database errors raised by our functions carry the code as their message.
function codeFor(error: NonNullable<DbError>): string {
  if (error.message && error.message in errors) return error.message;
  if (error.status === 401 || error.code?.startsWith('PGRST3')) return 'not_authenticated';
  return 'server_error';
}

export function createHandler(deps: Deps) {
  const log = deps.log ?? ((message, detail) => console.error(message, detail));

  return async (request: Request): Promise<Response> => {
    if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
    if (request.method !== 'POST') return json({ error: { code: 'method_not_allowed', message: 'Use POST.' } }, 405);

    const authorization = request.headers.get('Authorization') ?? '';
    if (!/^Bearer\s+\S+$/.test(authorization)) return fail('not_authenticated');

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return fail('invalid_payload');
    }
    const lessonId = body?.lesson_id;
    const prompt = body?.prompt;
    if (typeof lessonId !== 'string' || lessonId.length > 64 || typeof prompt !== 'string') {
      return fail('invalid_payload');
    }
    const localDay = typeof body.local_day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.local_day)
      ? body.local_day
      : null;

    const begun = await deps.begin(authorization, lessonId, prompt);
    if (begun.error || !begun.data) {
      const code = begun.error ? codeFor(begun.error) : 'server_error';
      if (code === 'server_error') log('begin_grading failed', begun.error);
      return fail(code);
    }
    const attempt = begun.data;
    const criteria = Array.isArray(attempt.criteria) && attempt.criteria.every((item) => typeof item === 'string')
      ? attempt.criteria as string[]
      : null;

    let grade: Grade | null = null;
    try {
      grade = await deps.grade({ track: attempt.track, lessonTitle: attempt.lesson_title, task: attempt.task, criteria, prompt });
    } catch (error) {
      // Never log the learner's prompt; the error message is enough.
      log('grader failed', error instanceof Error ? error.message : String(error));
    }

    const finished = await deps.finish(attempt.attempt_id, grade, localDay);
    if (finished.error || !finished.data) {
      log('finish_grading failed', finished.error);
      return fail('server_error');
    }
    if (!grade) return fail('grader_unavailable', { stats: finished.data.stats });
    return json(finished.data);
  };
}
