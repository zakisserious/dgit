// Accounts (#16) and guest progress migration (#17).
// Loaded after app.js, so it shares app.js's `state`, `save` and `openDialog`.
// Progress still lives in localStorage; signing in uploads the guest's progress
// once and merges the account's saved progress back into the browser.
{
  const config = window.DGIT_SUPABASE;
  const client = window.supabase && config ? window.supabase.createClient(config.url, config.publishableKey) : null;
  const here = () => location.origin + location.pathname + location.search;
  let user = null;
  let syncing = null;

  // app.js writes days as Y-M-D without zero padding; Postgres returns YYYY-MM-DD.
  const toDayKey = value => value ? value.split('-').map(Number).join('-') : undefined;

  async function ensureGuestId() {
    if (state.guestId) return state.guestId;
    const { data, error } = await client.rpc('start_guest_session');
    if (error) throw error;
    state.guestId = data;
    save();
    return data;
  }

  // Put lesson ids like 'marketing-2' or 'course-2-3' back into app.js's position lists.
  function mergeCompletions(lessonIds) {
    state.completed ??= {};
    state.courseModuleProgress ??= {};
    for (const id of lessonIds) {
      const course = id.match(/^course-(\d+)-(\d+)$/);
      const role = !course && id.match(/^([a-z]+)-(\d+)$/);
      const [list, position] = course
        ? [state.courseModuleProgress[Number(course[1]) - 1] ??= [], Number(course[2]) - 1]
        : role ? [state.completed[role[1]] ??= [], Number(role[2]) - 1] : [];
      if (list && !list.includes(position)) list.push(position);
    }
  }

  // Returns true when the page is about to reload.
  async function syncAfterSignIn() {
    if (state.syncedFor === user.id) return false;
    const guestId = await ensureGuestId();
    const claim = await client.rpc('claim_guest_progress', { guest_id: guestId, progress: state });
    if (claim.error) throw claim.error;

    const [completions, prompts] = await Promise.all([
      client.from('lesson_completions').select('lesson_id'),
      client.from('vault_prompts').select('body').eq('user_id', user.id).order('updated_at', { ascending: false })
    ]);
    if (completions.error) throw completions.error;
    if (prompts.error) throw prompts.error;

    const stats = claim.data.stats;
    const progress = () => JSON.stringify([state.completed, state.courseModuleProgress, state.xp, state.hearts, state.streak, state.vault]);
    const before = progress();
    mergeCompletions(completions.data.map(row => row.lesson_id));
    Object.assign(state, {
      xp: stats.xp,
      hearts: stats.hearts,
      streak: stats.streak,
      lastDay: toDayKey(stats.last_active_day) ?? state.lastDay,
      vault: [...new Set([...state.vault, ...prompts.data.map(row => row.body)])],
      guestId: null,
      syncedFor: user.id
    });
    save();
    // Show progress this browser didn't have yet (another device, or merged stats).
    if (progress() === before) return false;
    location.reload();
    return true;
  }

  const avatars = { fox: '🦊', panda: '🐼', owl: '🦉', bee: '🐝', lion: '🦁', octopus: '🐙' };
  const levels = ['New to AI', 'Use it sometimes', 'Use it regularly'];
  const escape = text => String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  let profile = null;

  async function loadProfile() {
    const { data, error } = await client.from('profiles')
      .select('display_name, avatar, track_id, ai_level, daily_goal_min, onboarded_at').eq('id', user.id).single();
    if (error) throw error;
    profile = data;
  }

  function savedSummary() {
    const lessons = [...Object.values(state.completed ?? {}), ...Object.values(state.courseModuleProgress ?? {})]
      .reduce((total, list) => total + list.length, 0);
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    return `${state.xp} XP, a ${state.streak}-day streak and ${plural(lessons, 'completed lesson')}`;
  }

  // Welcome step after the first sign-in, and "Edit profile" afterwards.
  function profilePanel(welcome) {
    const track = profile.track_id && roles[profile.track_id] ? profile.track_id : getRole(state.role);
    const level = profile.ai_level ?? (levels.includes(state.level) ? state.level : levels[0]);
    const goal = profile.daily_goal_min ?? (state.goal === 10 ? 10 : 5);
    const avatar = profile.avatar ?? 'fox';
    if (dialog.open) dialog.close();
    openDialog(`<p class="eyebrow">${welcome ? 'Welcome to DGIT' : 'Your profile'}</p>
      <h3>${welcome ? 'You’re signed in' : 'Edit your profile'}</h3>
      ${welcome ? `<p class="muted">Saved to your account: ${escape(savedSummary())}.</p>` : ''}
      <form id="profile-form" class="profile-form">
        <label for="profile-name">Display name</label>
        <input id="profile-name" name="display_name" required minlength="2" maxlength="40" autocomplete="nickname" value="${escape(profile.display_name)}" ${welcome ? 'autofocus' : ''}>
        <p class="muted">Shown on the leaderboard. Use a nickname if you prefer.</p>
        <fieldset class="avatar-picker"><legend>Avatar</legend>${Object.entries(avatars).map(([key, emoji]) =>
          `<label><input type="radio" name="avatar" value="${key}" ${key === avatar ? 'checked' : ''}><span aria-hidden="true">${emoji}</span><span class="sr-only">${key}</span></label>`).join('')}</fieldset>
        <label for="profile-track">Your track</label>
        <select id="profile-track" name="track_id">${Object.entries(roles).map(([id, item]) =>
          `<option value="${id}" ${id === track ? 'selected' : ''}>${item.name}</option>`).join('')}</select>
        <label for="profile-level">AI comfort level</label>
        <select id="profile-level" name="ai_level">${levels.map(item =>
          `<option ${item === level ? 'selected' : ''}>${item}</option>`).join('')}</select>
        <fieldset><legend>Daily goal</legend>${[5, 10].map(minutes =>
          `<label><input type="radio" name="daily_goal_min" value="${minutes}" ${minutes === goal ? 'checked' : ''}> ${minutes} minutes</label>`).join('')}</fieldset>
        <button class="btn primary" type="submit">${welcome ? 'Save and continue' : 'Save changes'}</button>
        <p class="feedback" role="status" id="profile-status"></p>
      </form>`);
    const form = dialog.querySelector('#profile-form');
    form.onsubmit = async event => {
      event.preventDefault();
      const data = new FormData(form);
      const changes = {
        display_name: data.get('display_name').trim(),
        avatar: data.get('avatar'),
        track_id: data.get('track_id'),
        ai_level: data.get('ai_level'),
        daily_goal_min: Number(data.get('daily_goal_min'))
      };
      const status = form.querySelector('#profile-status');
      if (changes.display_name.length < 2) { status.textContent = 'Use at least 2 characters.'; return; }
      if (!profile.onboarded_at) changes.onboarded_at = new Date().toISOString();
      form.querySelector('[type=submit]').disabled = true;
      const { error } = await client.from('profiles').update(changes).eq('id', user.id);
      if (error) {
        status.textContent = 'Couldn’t save. Try again.';
        form.querySelector('[type=submit]').disabled = false;
        return;
      }
      Object.assign(profile, changes);
      const setupChanged = state.role !== changes.track_id || state.level !== changes.ai_level || state.goal !== changes.daily_goal_min;
      Object.assign(state, { role: changes.track_id, level: changes.ai_level, goal: changes.daily_goal_min, started: true });
      save();
      dialog.close();
      if (setupChanged && ['learn', 'start', 'practice'].includes(page)) location.reload();
      else renderAccountButton();
    };
  }

  function accountPanel() {
    openDialog(`<p class="eyebrow">Your account</p>
      <h3>${avatars[profile?.avatar] ?? ''} ${escape(profile?.display_name ?? 'Signed in')}</h3>
      <p class="muted">Signed in as ${escape(user.email ?? 'your account')}.</p>
      <button class="btn primary" id="edit-profile" type="button">Edit profile</button>
      <button class="btn" id="sign-out" type="button">Sign out</button>`);
    dialog.querySelector('#edit-profile').onclick = () => profilePanel(false);
    dialog.querySelector('#sign-out').onclick = signOut;
  }

  async function afterSignIn() {
    if (await syncAfterSignIn()) return;
    await loadProfile();
    renderAccountButton();
    if (!profile.onboarded_at) profilePanel(true);
  }

  async function signOut() {
    await client.auth.signOut();
    // The next person on this browser starts as a new guest.
    const { dark } = state;
    localStorage.removeItem('dgit-playbook');
    localStorage.setItem('dgit-playbook', JSON.stringify({ dark }));
    location.reload();
  }

  function signInPanel(title, intro) {
    openDialog(`<p class="eyebrow">Your account</p><h3>${title}</h3><p class="muted">${intro}</p>
      <button class="btn primary" id="google-sign-in" type="button">Continue with Google</button>
      <form id="email-sign-in"><label for="sign-in-email">Or get a sign-in link by email</label>
        <input id="sign-in-email" name="email" type="email" autocomplete="email" required>
        <button class="btn" type="submit">Email me a link</button></form>
      <p class="feedback" role="status" id="sign-in-status"></p>`);
    const status = dialog.querySelector('#sign-in-status');
    dialog.querySelector('#google-sign-in').onclick = async () => {
      const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: here() } });
      if (error) status.textContent = 'Google sign-in is not available right now. Try email instead.';
    };
    dialog.querySelector('#email-sign-in').onsubmit = async event => {
      event.preventDefault();
      const submit = event.currentTarget.querySelector('button');
      submit.disabled = true;
      status.textContent = 'Sending…';
      const email = new FormData(event.currentTarget).get('email');
      const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: here() } });
      status.textContent = error
        ? (error.status === 429 ? 'Too many emails sent. Wait a few minutes and try again.' : 'That didn’t work. Check the address and try again.')
        : 'Check your inbox for a sign-in link. Open it in this browser.';
      submit.disabled = false;
    };
  }

  function renderAccountButton() {
    const actions = document.querySelector('header .actions');
    if (!actions) return;
    actions.querySelector('#account')?.remove();
    const control = document.createElement('button');
    control.className = 'btn';
    control.id = 'account';
    control.type = 'button';
    control.textContent = !user ? 'Sign in'
      : profile?.display_name ? `${avatars[profile.avatar] ?? ''} ${profile.display_name}`.trim() : 'Account';
    if (user?.email) control.title = 'Signed in as ' + user.email;
    control.onclick = user ? accountPanel : () => signInPanel('Sign in', 'Keep your XP, streak and saved prompts on every device.');
    actions.prepend(control);
  }

  // Called by app.js after Lesson 1. Returns true if it showed the sign-up panel.
  window.dgitAccount = {
    offerSave() {
      if (!client || user) return false;
      signInPanel('Save your +20 XP & streak', 'You finished your first lesson. Sign up so your progress is never lost.');
      return true;
    }
  };

  if (client) {
    renderAccountButton();
    client.auth.onAuthStateChange((event, session) => {
      user = session?.user ?? null;
      if (!user) profile = null;
      renderAccountButton();
      // Supabase advises against awaiting other calls inside this callback.
      if (user && !syncing) setTimeout(() => {
        syncing ??= afterSignIn()
          .catch(error => console.error('DGIT sign-in sync failed', error))
          .finally(() => { syncing = null; });
      }, 0);
      else if (event === 'INITIAL_SESSION') ensureGuestId().catch(error => console.error('DGIT guest id failed', error));
    });
  }
}
