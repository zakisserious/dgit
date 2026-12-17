// Profile page: who you are, your numbers, progress per track, trophies, recent activity,
// AI feedback history, profile editing and account deletion.
// Loaded after app.js and account.js. Everything a learner typed is inserted as text, never HTML.
{
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const panel = (title, ...children) => {
    const section = el('section', 'panel');
    section.append(el('h2', '', title), ...children);
    return section;
  };
  const day = value => new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const tile = (value, label, note) => {
    const box = el('div', 'stat-tile');
    box.append(el('strong', '', value), el('span', '', label));
    if (note) box.append(el('small', 'muted', note));
    return box;
  };
  const bar = (name, done, total, href) => {
    const row = el('div', 'track-progress');
    const label = el(href ? 'a' : 'span', '', name);
    if (href) label.href = href;
    const meter = el('progress');
    meter.max = total;
    meter.value = done;
    meter.setAttribute('aria-label', `${name}: ${done} of ${total}`);
    row.append(label, meter, el('span', 'muted', `${done}/${total}`));
    return row;
  };

  function shell() {
    main.innerHTML = pageShell(`<p class="eyebrow">Your profile</p><div id="profile-root"><p class="muted">Loading your profile…</p></div>`);
    return document.querySelector('#profile-root');
  }

  // Signed out: show this browser's progress and invite sign-in.
  function renderGuest(root) {
    const lessons = Object.values(state.completed ?? {}).flat().length + Object.values(state.courseModuleProgress ?? {}).flat().length;
    const hero = el('section', 'profile-hero panel');
    hero.append(el('span', 'profile-avatar', '🙂'));
    const who = el('div');
    who.append(el('h1', '', 'Guest learner'), el('p', 'muted', 'Your progress is saved in this browser only.'));
    const signIn = el('button', 'btn primary', 'Sign in to save your profile');
    signIn.type = 'button';
    signIn.onclick = () => window.dgitAccount.signIn();
    who.append(signIn);
    hero.append(who);
    const tiles = el('div', 'stat-tiles');
    tiles.append(tile(`${state.xp ?? 0}`, 'XP'), tile(`${state.streak ?? 0}`, 'day streak'), tile(`${state.hearts ?? 5}`, 'hearts'), tile(`${lessons}`, 'lessons done'));
    root.replaceChildren(hero, tiles,
      panel('With an account you also get', Object.assign(el('ul'), {
        innerHTML: '<li>Your progress on every device</li><li>A place on the weekly leaderboard</li><li>Trophies</li><li>AI feedback on your prompts</li>'
      })));
  }

  async function renderAccount(root) {
    const account = window.dgitAccount;
    const client = account.client;
    const me = account.user;
    const [profileRes, stats, tracks, completions, trophies, board, activity, graded, vault] = await Promise.all([
      client.from('profiles').select('display_name, avatar, track_id, ai_level, daily_goal_min, created_at').eq('id', me.id).single(),
      client.rpc('my_stats'),
      client.from('tracks').select('id, kind, name, status, position, lessons(id, title)').order('position'),
      client.from('lesson_completions').select('lesson_id'),
      client.rpc('my_trophies'),
      client.rpc('get_leaderboard', { p_limit: 100 }),
      client.from('xp_events').select('amount, reason, lesson_id, created_at').order('created_at', { ascending: false }).limit(8),
      client.from('attempts').select('lesson_id, score, correct, created_at').eq('kind', 'sandbox').not('score', 'is', null).order('created_at', { ascending: false }).limit(5),
      client.from('vault_prompts').select('id', { count: 'exact', head: true }).eq('user_id', me.id)
    ]);
    const failed = [profileRes, stats, tracks, completions].find(result => result.error);
    if (failed) {
      root.replaceChildren(el('p', 'feedback', 'Couldn’t load your profile. Refresh to try again.'));
      console.error('DGIT profile failed', failed.error);
      return;
    }
    const profile = profileRes.data;
    const s = stats.data;
    const done = new Set(completions.data.map(row => row.lesson_id));
    const titles = Object.fromEntries(tracks.data.flatMap(t => t.lessons.map(l => [l.id, l.title])));
    const myTrack = tracks.data.find(t => t.id === profile.track_id);
    const myRow = board.data?.find(row => row.is_me);
    const earned = (trophies.data ?? []).filter(t => t.earned_at);

    // Who you are
    const hero = el('section', 'profile-hero panel');
    hero.append(el('span', 'profile-avatar', account.avatars[profile.avatar] ?? '🙂'));
    const who = el('div');
    const facts = [myTrack?.name, profile.ai_level, profile.daily_goal_min && `${profile.daily_goal_min} min a day`].filter(Boolean).join(' · ');
    who.append(el('h1', '', profile.display_name || 'Learner'), el('p', 'muted', facts),
      el('p', 'muted', `Member since ${new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })} · ${me.email ?? ''}`));
    const actions = el('div', 'actions');
    const edit = el('button', 'btn primary', 'Edit profile');
    edit.type = 'button';
    edit.onclick = () => account.editProfile();
    const out = el('button', 'btn', 'Sign out');
    out.type = 'button';
    out.onclick = () => account.signOut();
    actions.append(edit, out);
    who.append(actions);
    hero.append(who);

    // Numbers
    const nextHeart = s.next_heart_at ? `next in ${Math.max(1, Math.round((new Date(s.next_heart_at) - Date.now()) / 60000))} min` : 'full';
    const tiles = el('div', 'stat-tiles');
    tiles.append(
      tile(`${s.xp}`, 'total XP'),
      tile(`${s.streak}`, 'day streak', s.last_active_day ? `last active ${day(s.last_active_day)}` : undefined),
      tile(`${s.hearts}/5`, 'hearts', nextHeart),
      tile(`${done.size}`, 'lessons done'),
      tile(myRow ? `#${myRow.rank}` : '—', 'this week', myRow ? `${myRow.xp} XP this week` : 'earn XP to rank'),
      tile(`${earned.length}/${trophies.data?.length ?? 0}`, 'trophies'),
      tile(`${vault.count ?? 0}`, 'saved prompts')
    );

    // Progress per track and course
    const roles = el('div', 'track-progress-list');
    const courses = el('div', 'track-progress-list');
    for (const t of tracks.data) {
      if (t.status !== 'live' || !t.lessons.length) continue;
      const count = t.lessons.filter(l => done.has(l.id)).length;
      if (t.kind === 'role') roles.append(bar(t.name, count, t.lessons.length, `learn.html?role=${t.id}`));
      else courses.append(bar(t.name, count, t.lessons.length, `course.html?id=${t.id.split('-')[1]}`));
    }

    // Trophies
    const grid = el('div', 'trophies');
    for (const t of trophies.data ?? []) {
      const item = el('div', `trophy ${t.earned_at ? 'earned' : 'locked'}`);
      item.append(el('span', 'trophy-icon', t.icon), el('strong', '', t.name),
        el('span', 'muted', t.earned_at ? `Earned ${day(t.earned_at)}` : t.description));
      grid.append(item);
    }

    // Recent XP
    const reasons = { lesson_complete: 'Completed', guest_migration: 'Saved from guest progress', challenge: 'Challenge', adjustment: 'Adjustment' };
    const recent = el('ul', 'activity');
    for (const event of activity.data ?? []) {
      const item = el('li');
      item.append(el('strong', '', `+${event.amount} XP`),
        el('span', '', `${reasons[event.reason] ?? event.reason}${event.lesson_id ? ': ' + (titles[event.lesson_id] ?? event.lesson_id) : ''}`),
        el('span', 'muted', day(event.created_at)));
      recent.append(item);
    }
    if (!recent.children.length) recent.append(el('li', 'muted', 'No XP yet. Finish a lesson to get started.'));

    // AI feedback history
    const history = el('ul', 'activity');
    for (const attempt of graded.data ?? []) {
      const item = el('li');
      item.append(el('strong', '', `${attempt.score}/100`),
        el('span', '', `${titles[attempt.lesson_id] ?? attempt.lesson_id} · ${attempt.correct ? 'passed' : 'not yet'}`),
        el('span', 'muted', day(attempt.created_at)));
      history.append(item);
    }
    if (!history.children.length) {
      const empty = el('li', 'muted');
      empty.append('No graded prompts yet. Try “Get AI feedback” in the ', Object.assign(el('a', '', 'Practice lab'), { href: 'practice.html' }), '.');
      history.append(empty);
    }

    // Password
    const passwordButton = el('button', 'btn', 'Set or change password');
    passwordButton.type = 'button';
    passwordButton.onclick = () => account.changePassword();
    const passwordSection = panel('Password', el('p', 'muted', 'Sign in with your email and password, Google, or an email link.'), passwordButton);

    // Delete account
    const danger = panel('Delete account', el('p', 'muted', 'This permanently deletes your profile, XP, progress, trophies and saved prompts. It can’t be undone.'));
    danger.classList.add('danger-zone');
    const form = el('form', 'delete-form');
    const label = el('label', '', 'Type DELETE to confirm');
    label.htmlFor = 'delete-confirm';
    const input = el('input');
    input.id = 'delete-confirm';
    input.autocomplete = 'off';
    const go = el('button', 'btn danger', 'Delete my account');
    go.type = 'submit';
    const status = el('p', 'feedback');
    status.setAttribute('role', 'status');
    form.append(label, input, go, status);
    form.onsubmit = async event => {
      event.preventDefault();
      if (input.value.trim() !== 'DELETE') { status.textContent = 'Type DELETE in capitals to confirm.'; input.focus(); return; }
      go.disabled = true;
      status.textContent = 'Deleting…';
      const error = await account.deleteAccount();
      if (error) { status.textContent = error.message; go.disabled = false; }
    };
    danger.append(form);

    root.replaceChildren(hero, tiles,
      panel('Your tracks', roles), panel('Courses', courses),
      panel(`Trophies · ${earned.length} of ${trophies.data?.length ?? 0}`, grid),
      panel('Recent XP', recent), panel('AI feedback history', history), passwordSection, danger);
  }

  if (page === 'profile') {
    const root = shell();
    const render = () => {
      if (!window.dgitAccount?.client) { renderGuest(root); return; }
      (window.dgitAccount.user ? renderAccount(root) : Promise.resolve(renderGuest(root)))
        .catch(error => { console.error('DGIT profile failed', error); root.replaceChildren(el('p', 'feedback', 'Couldn’t load your profile. Refresh to try again.')); });
    };
    document.addEventListener('dgit:account', render);
    if (window.dgitAccount?.settled || !window.dgitAccount?.client) render();
  }
}
