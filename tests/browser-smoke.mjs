// Browser smoke test: opens every page and clicks the main buttons, as a guest and as a
// signed-in learner, and fails on any uncaught error. Supabase is replaced by a fake
// client, so this never touches the hosted project (no test users, no analytics rows).
// Run: python3 -m http.server 8000 & node tests/browser-smoke.mjs
import { chromium } from 'playwright';

const base = process.env.SITE_URL ?? 'http://localhost:8000';
const pages = ['index', 'tracks', 'start', 'learn', 'practice', 'course', 'progression', 'leaderboard', 'profile'];

// Stand-in for supabase-js. Every query resolves; tables return believable rows.
const fakeSupabase = signedIn => `{
  const uid = '11111111-2222-4333-8444-555555555555';
  const user = ${signedIn} ? { id: uid, email: 'learner@example.com', app_metadata: { providers: ['google'] }, user_metadata: {} } : null;
  const stats = { xp: 40, hearts: 4, streak: 2, last_active_day: '2026-12-17', next_heart_at: null };
  const rows = {
    profiles: { display_name: 'Sam', avatar: 'owl', avatar_url: null, track_id: 'finance', ai_level: 'New to AI', daily_goal_min: 5, created_at: '2026-12-01T00:00:00Z', onboarded_at: '2026-12-01T00:00:00Z' },
    tracks: [{ id: 'finance', kind: 'role', name: 'Finance', status: 'live', position: 1, lessons: [{ id: 'finance-1', title: 'Variance analysis' }] }],
    lesson_completions: [{ lesson_id: 'finance-1' }],
    xp_events: [{ amount: 20, reason: 'lesson_complete', lesson_id: 'finance-1', created_at: '2026-12-17T10:00:00Z' }],
    attempts: [], vault_prompts: []
  };
  const rpcs = {
    my_stats: stats, my_trophies: [], get_leaderboard: [{ rank: 1, display_name: 'Sam', avatar: 'owl', track_id: 'finance', xp: 40, is_me: true, avatar_url: null }],
    claim_guest_progress: { stats }, start_guest_session: 'guest-1', submit_attempt: { correct: true, xp_awarded: 20, lesson_completed: true, stats }
  };
  const query = table => {
    let single = false;
    const chain = new Proxy({}, { get: (_, key) => {
      if (key === 'then') return done => done({ data: single ? rows[table] : [].concat(rows[table] ?? []), error: null, count: 0 });
      if (key === 'single' || key === 'maybeSingle') return () => { single = true; return chain; };
      return () => chain;
    } });
    return chain;
  };
  window.supabase = { createClient: () => ({
    auth: {
      onAuthStateChange: cb => { setTimeout(() => cb('INITIAL_SESSION', user && { user })); return { data: { subscription: { unsubscribe() {} } } }; },
      getSession: async () => ({ data: { session: user && { user, access_token: 't' } }, error: null }),
      getUser: async () => ({ data: { user }, error: null }),
      signOut: async () => ({ error: null }), signInWithOAuth: async () => ({ error: null }),
      signInWithPassword: async () => ({ error: null }), signUp: async () => ({ error: null }),
      signInWithOtp: async () => ({ error: null }), updateUser: async () => ({ data: { user }, error: null }),
      resetPasswordForEmail: async () => ({ error: null })
    },
    from: query,
    rpc: async name => ({ data: rpcs[name] ?? null, error: null }),
    functions: { invoke: async () => ({ data: { score: 84, passed: true, xp_awarded: 20, lesson_completed: true, feedback: { strengths: ['Clear task.'], improvements: [] }, stats }, error: null }) },
    storage: { from: () => ({ list: async () => ({ data: [], error: null }), upload: async () => ({ data: {}, error: null }), remove: async () => ({ data: [], error: null }), getPublicUrl: path => ({ data: { publicUrl: 'https://example.supabase.co/storage/v1/object/public/avatars/' + path } }) }) }
  }) };
}`;

const failures = [];
const check = (ok, label) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures.push(label); };

async function session(browser, signedIn) {
  const context = await browser.newContext();
  await context.route('**/vendor/supabase-*.js', route => route.fulfill({ contentType: 'text/javascript', body: fakeSupabase(signedIn) }));
  await context.route(/supabase\.co\//, route => route.abort());
  await context.addInitScript(signedIn => {
    if (!localStorage.getItem('dgit-playbook')) localStorage.setItem('dgit-playbook', JSON.stringify(
      { role: 'finance', level: 'New to AI', goal: 5, started: true, xp: 0, hearts: 5, streak: 0, completed: {}, vault: [], ...(signedIn ? { syncedFor: '11111111-2222-4333-8444-555555555555' } : {}) }));
  }, signedIn);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return { context, page, errors };
}

async function run(browser, signedIn) {
  const who = signedIn ? 'signed in' : 'guest';
  const { context, page, errors } = await session(browser, signedIn);
  const settle = () => page.waitForTimeout(400);

  for (const name of pages) {
    await page.goto(`${base}/${name}.html${name === 'course' ? '?id=1' : ''}`);
    await settle();
  }
  check(!errors.length, `${who}: every page loads without errors ${errors.join(' | ')}`);

  // First lesson: open it, answer until correct, finish.
  errors.length = 0;
  await page.goto(`${base}/learn.html`);
  await page.click('[data-lesson]:enabled', { timeout: 3000 });
  await page.click('#check', { timeout: 3000 });
  for (const option of await page.$$('[data-option]')) {
    if (await page.isEnabled('#finish')) break;
    if (await option.isEnabled()) await option.click();
    await page.waitForTimeout(50);
  }
  check(await page.isEnabled('#finish'), `${who}: a lesson can be answered`);
  await page.click('#finish');
  await settle();
  check(!errors.length, `${who}: finishing a lesson works ${errors.join(' | ')}`);

  // Practice lab: AI feedback.
  errors.length = 0;
  await page.goto(`${base}/practice.html`);
  await page.waitForSelector('#grade-prompt', { timeout: 5000 }).catch(() => {});
  await page.fill('#prompt', 'Summarize the three largest variances for the CFO in a table and flag missing figures.');
  await page.click('#grade-prompt', { timeout: 3000 }).catch(() => errors.push('no Get AI feedback button'));
  await settle();
  const graded = signedIn ? await page.$('.grade-result h3') : await page.$('dialog[open]');
  check(Boolean(graded) && !errors.length, `${who}: Get AI feedback ${signedIn ? 'shows a score' : 'asks to sign in'} ${errors.join(' | ')}`);

  // Course check.
  errors.length = 0;
  await page.goto(`${base}/course.html?id=1`);
  const choice = await page.$('.course-choice input');
  if (choice) { await choice.check(); await page.click('button[type=submit]'); await settle(); }
  check(!errors.length, `${who}: course check works ${errors.join(' | ')}`);

  // Profile and editing.
  errors.length = 0;
  await page.goto(`${base}/profile.html`);
  await page.waitForSelector('#profile-root h1', { timeout: 5000 }).catch(() => {});
  if (signedIn) {
    await page.click('.profile-hero .btn.primary');
    await page.waitForSelector('.profile-form', { timeout: 3000 }).catch(() => {});
    check(Boolean(await page.$('.profile-form')), 'signed in: Edit profile opens');
  }
  check(Boolean(await page.$('#profile-root h1')) && !errors.length, `${who}: profile page renders ${errors.join(' | ')}`);

  // Account button opens a panel.
  errors.length = 0;
  await page.goto(`${base}/tracks.html`);
  await page.waitForSelector('#account', { timeout: 5000 }).catch(() => {});
  await page.click('#account');
  check(Boolean(await page.$('dialog[open]')) && !errors.length, `${who}: account button opens a panel ${errors.join(' | ')}`);

  await context.close();
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
try {
  await run(browser, false);
  await run(browser, true);
} finally {
  await browser.close();
}
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll browser checks passed');
