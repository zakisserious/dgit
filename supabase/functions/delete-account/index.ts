// delete-account: a signed-in learner deletes their own account.
// Deleting the auth user removes everything they own (profile, stats, progress, vault,
// trophies, events) through the database's cascading foreign keys; profile photos are
// removed from Storage first.
// The secret key never leaves the server; the learner proves who they are with their own token.
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

const env = (name: string) => Deno.env.get(name) ?? '';
function secretKey(): string {
  try {
    const key = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default;
    if (key) return key;
  } catch {
    // Not set or not JSON: use the legacy key.
  }
  return env('SUPABASE_SERVICE_ROLE_KEY');
}

const admin = createClient(env('SUPABASE_URL'), secretKey(), { auth: { persistSession: false, autoRefreshToken: false } });
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return json({ error: { code: 'method_not_allowed', message: 'Use POST.' } }, 405);

  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const { data, error } = token ? await admin.auth.getUser(token) : { data: { user: null }, error: null };
  if (error || !data.user) return json({ error: { code: 'not_authenticated', message: 'Sign in again, then retry.' } }, 401);

  // The learner must type DELETE in the site, so a stray request can't remove an account.
  const body = await request.json().catch(() => ({}));
  if (body?.confirm !== 'DELETE') return json({ error: { code: 'invalid_payload', message: 'Type DELETE to confirm.' } }, 400);

  // Profile photos live in Storage, outside the cascade: remove the learner's folder first.
  const photos = admin.storage.from('avatars');
  const { data: files } = await photos.list(data.user.id, { limit: 100 });
  if (files?.length) {
    const gone = await photos.remove(files.map((file) => `${data.user.id}/${file.name}`));
    if (gone.error) console.error('delete-account: photo cleanup failed', gone.error.message);
  }

  const removed = await admin.auth.admin.deleteUser(data.user.id);
  if (removed.error) {
    console.error('delete-account failed', removed.error.message);
    return json({ error: { code: 'server_error', message: 'Something went wrong. Try again.' } }, 500);
  }
  return json({ deleted: true });
});
