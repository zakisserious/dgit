// Profile page: who you are, your numbers, progress, trophies, recent activity, and
// account settings (edit profile and photo, password, delete account).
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
  const button = (text, className, onclick) => {
    const control = el('button', className, text);
    control.type = 'button';
    control.onclick = onclick;
    return control;
  };
  const link = (text, href, className = '') => Object.assign(el('a', className, text), { href });
  const day = value => new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const tile = (icon, value, label, note) => {
    const box = el('div', 'stat-tile');
    const art = Object.assign(el('img', 'pixel-icon'), { src: 'assets/img/icons/' + icon, alt: '', width: 28, height: 28 });
    box.append(art, el('strong', '', value), el('span', '', label));
    if (note) box.append(el('small', 'muted', note));
    return box;
  };
  const bar = (name, done, total, href) => {
    const row = el('div', 'track-progress');
    const meter = el('div', 'seg-bar');
    meter.setAttribute('role', 'progressbar');
    meter.setAttribute('aria-label', `${name}: ${done} of ${total}`);
    meter.setAttribute('aria-valuemin', '0');
    meter.setAttribute('aria-valuemax', String(total));
    meter.setAttribute('aria-valuenow', String(done));
    for (let i = 0; i < total; i++) meter.append(el('span', i < done ? 'on' : ''));
    row.append(link(name, href), meter, el('span', 'muted', `${done}/${total}`));
    return row;
  };

  function shell() {
    main.innerHTML = pageShell(`<div id="profile-root" class="profile"><p class="muted">Loading your profile…</p></div>`);
    return document.querySelector('#profile-root');
  }

  // Signed out: this browser's progress and a reason to sign in.
  function renderGuest(root) {
    const account = window.dgitAccount;
    const lessons = Object.values(state.completed ?? {}).flat().length + Object.values(foldCourseProgress()).flat().length;
    const hero = el('section', 'profile-hero panel');
    const photo = el('button', 'avatar-edit');
    photo.type = 'button';
    photo.setAttribute('aria-label', 'Change profile icon');
    photo.append(account?.avatarNode({avatar: state.guestAvatar}, 'avatar avatar-xl') ?? el('span', 'avatar avatar-xl', '🙂'),
      el('span', 'avatar-edit-badge', 'Edit'));
    photo.disabled = !account;
    photo.onclick = edit;
    hero.append(photo);
    const who = el('div', 'profile-who');
    who.append(el('p', 'eyebrow', 'Your profile'), el('h1', '', 'Guest learner'),
      el('p', 'muted', 'Your progress is saved in this browser only. Sign in to keep it everywhere.'));
    const actions = el('div', 'actions');
    actions.append(button('Sign in or create an account', 'btn primary', () => account?.signIn()));
    if (account) actions.append(button('Edit profile', 'btn', edit));
    who.append(actions);
    hero.append(who);
    const tiles = el('div', 'stat-tiles');
    tiles.append(tile('xp.svg', `${state.xp ?? 0}`, 'XP'),
      state.streak ? tile('streak.svg', `${state.streak}`, 'day streak') : tile('streak.svg', '0', 'Start your streak today'),
      tile('heart.png', `${state.hearts ?? 5}`, 'hearts'), tile('learn.svg', `${lessons}`, 'lessons done'));
    const perks = el('ul', 'perks');
    for (const text of ['Your progress on every device', 'A profile photo and a place on the weekly leaderboard', 'Trophies as you learn', 'AI feedback on your prompts'])
      perks.append(el('li', '', text));
    root.replaceChildren(hero, tiles, panel('With an account you also get', perks));
    currentEdit = edit;

    function edit() {
      if (root.querySelector('.profile-edit')) return;
      const editor = el('section', 'panel profile-edit');
      const form = el('form', 'profile-form');
      const selected = account.isAvatarChoice(state.guestAvatar) ? state.guestAvatar : 'pixel-aliens';
      const preview = account.avatarNode({avatar: selected}, 'avatar avatar-xl');
      const picker = account.createAvatarPicker(selected);
      const formActions = el('div', 'actions form-actions');
      const submit = el('button', 'btn primary', 'Save icon');
      submit.type = 'submit';
      const close = () => renderGuest(root);
      formActions.append(submit, button('Cancel', 'btn', close));
      form.append(preview, picker, formActions);
      picker.addEventListener('change', event => {
        if (event.target.name !== 'avatar') return;
        const icon = account.avatarNode({avatar: event.target.value});
        preview.replaceChildren(...icon.childNodes);
      });
      form.onsubmit = event => {
        event.preventDefault();
        const chosen = new FormData(form).get('avatar');
        if (!account.isAvatarChoice(chosen)) return;
        state.guestAvatar = chosen;
        save();
        close();
      };
      editor.append(el('h2', '', 'Edit profile'), el('p', 'muted', 'Your icon is saved in this browser.'), form);
      hero.hidden = true;
      hero.after(editor);
      picker.querySelector('[name=avatar]:checked')?.focus({preventScroll: true});
      editor.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    }
  }

  async function renderAccount(root) {
    const account = window.dgitAccount;
    const client = account.client;
    const me = account.user;
    const [profileRes, stats, tracks, completions, trophies, board, activity, graded, vault] = await Promise.all([
      client.from('profiles').select('display_name, avatar, avatar_url, track_id, ai_level, daily_goal_min, created_at').eq('id', me.id).single(),
      client.rpc('my_stats'),
      client.from('tracks').select('id, kind, name, status, position, lessons(id, title)').order('position'),
      client.from('lesson_completions').select('lesson_id'),
      client.rpc('my_trophies'),
      client.rpc('get_leaderboard', { p_limit: 100 }),
      client.from('xp_events').select('amount, reason, lesson_id, created_at').order('created_at', { ascending: false }).limit(10),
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
    const photo = el('button', 'avatar-edit');
    photo.type = 'button';
    photo.setAttribute('aria-label', 'Change profile photo or icon');
    photo.append(account.avatarNode(profile, 'avatar avatar-xl'), el('span', 'avatar-edit-badge', 'Edit'));
    photo.onclick = () => edit(true);
    const who = el('div', 'profile-who');
    const facts = el('div', 'profile-facts');
    for (const fact of [myTrack?.name, profile.ai_level, profile.daily_goal_min && `${profile.daily_goal_min} min a day`].filter(Boolean))
      facts.append(el('span', 'chip', fact));
    who.append(el('p', 'eyebrow', 'Your profile'), el('h1', '', profile.display_name || 'Learner'), facts,
      el('p', 'muted', `Member since ${new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`));
    const actions = el('div', 'actions');
    actions.append(button('Edit profile', 'btn primary', () => edit()), button('Sign out', 'btn', () => account.signOut()));
    who.append(actions);
    hero.append(photo, who);

    // Numbers
    const nextHeart = s.next_heart_at ? `next in ${Math.max(1, Math.round((new Date(s.next_heart_at) - Date.now()) / 60000))} min` : 'full';
    const tiles = el('div', 'stat-tiles');
    tiles.append(
      tile('xp.svg', `${s.xp}`, 'total XP', `${done.size} lessons done`),
      s.streak ? tile('streak.svg', `${s.streak}`, 'day streak', s.last_active_day ? `last active ${day(s.last_active_day)}` : '')
        : tile('streak.svg', '0', 'Start your streak today'),
      tile('heart.png', `${s.hearts}/5`, 'hearts', nextHeart),
      tile('trophy.svg', myRow ? `#${myRow.rank}` : 'None', 'this week', myRow ? `${myRow.xp} XP this week` : 'Earn XP to rank')
    );

    // Progress per track and course
    const progress = el('section', 'panel');
    progress.append(el('h2', '', 'Progress'));
    const roles = el('div', 'track-progress-list');
    const courses = el('div', 'track-progress-list');
    for (const t of tracks.data) {
      if (t.status !== 'live' || !t.lessons.length) continue;
      const count = t.lessons.filter(l => done.has(l.id)).length;
      if (t.kind === 'role') roles.append(bar(t.name, count, t.lessons.length, `learn.html?role=${t.id}`));
      else courses.append(bar(t.name, count, t.lessons.length, `course.html?id=${t.id.split('-')[1]}`));
    }
    progress.append(el('h3', '', 'Role tracks'), roles, el('h3', '', 'Courses'), courses);

    // Recent activity: XP and AI feedback, newest first
    const reasons = { lesson_complete: 'Completed', guest_migration: 'Saved from guest progress', challenge: 'Challenge', adjustment: 'Adjustment' };
    const events = [
      ...(activity.data ?? []).map(e => ({ at: e.created_at, badge: `+${e.amount} XP`, kind: 'xp',
        text: `${reasons[e.reason] ?? e.reason}${e.lesson_id ? ': ' + (titles[e.lesson_id] ?? e.lesson_id) : ''}` })),
      ...(graded.data ?? []).map(a => ({ at: a.created_at, badge: `${a.score}/100`, kind: a.correct ? 'pass' : 'retry',
        text: `AI feedback · ${titles[a.lesson_id] ?? a.lesson_id} · ${a.correct ? 'passed' : 'not yet'}` }))
    ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10);
    const recent = el('ul', 'activity');
    for (const e of events) {
      const item = el('li');
      item.append(el('strong', `badge ${e.kind}`, e.badge), el('span', '', e.text), el('span', 'muted', day(e.at)));
      recent.append(item);
    }
    if (!events.length) {
      const empty = el('li', 'muted empty');
      empty.append('Nothing yet. ', link('Finish a lesson', 'learn.html'), ' or try “Get AI feedback” in the ', link('Practice lab', 'practice.html'), '.');
      recent.append(empty);
    }

    // Trophies
    const grid = el('div', 'trophies');
    for (const t of trophies.data ?? []) {
      const item = el('div', `trophy ${t.earned_at ? 'earned' : 'locked'}`);
      item.title = t.description;
      item.append(el('span', 'trophy-icon', t.icon), el('strong', '', t.name),
        el('span', 'muted', t.earned_at ? `Earned ${day(t.earned_at)}` : t.description));
      grid.append(item);
    }
    const trophyPanel = panel('Trophies', el('p', 'muted', `${earned.length} of ${trophies.data?.length ?? 0} earned`), grid);

    // Saved prompts
    const prompts = panel('Prompt vault', el('p', '', `${vault.count ?? 0} saved prompt${vault.count === 1 ? '' : 's'}`),
      link('Open the Practice lab', 'practice.html', 'btn'));

    // Account settings
    const settings = el('section', 'panel settings');
    settings.append(el('h2', '', 'Account settings'));
    const row = (label, value, control) => {
      const item = el('div', 'setting-row');
      const text = el('div');
      text.append(el('strong', '', label), el('span', 'muted', value));
      item.append(text);
      if (control) item.append(control);
      return item;
    };
    settings.append(
      row('Email', me.email ?? 'Not set'),
      row('Password', 'Sign in with email and password, Google, or an email link.', button('Change password', 'btn', () => account.changePassword()))
    );
    const danger = el('details', 'danger-zone');
    danger.append(el('summary', '', 'Delete account'),
      el('p', 'muted', 'This permanently deletes your profile, photo, XP, progress, trophies and saved prompts. It can’t be undone.'));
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
    settings.append(danger);

    const columns = el('div', 'profile-grid');
    const left = el('div', 'profile-col');
    const right = el('div', 'profile-col');
    left.append(progress, panel('Recent activity', recent));
    right.append(trophyPanel, prompts);
    columns.append(left, right);
    root.replaceChildren(hero, tiles, columns, settings);

    // Edit inline, in place of the hero card.
    function edit(focusAvatar = false) {
      if (root.querySelector('.profile-edit')) return;
      const editor = el('section', 'panel profile-edit');
      editor.append(el('h2', '', 'Edit profile'));
      const profileForm = account.profileForm(false);
      editor.append(profileForm);
      hero.hidden = true;
      hero.after(editor);
      const close = () => { history.replaceState(null, '', location.pathname + location.search); render(); };
      profileForm.addEventListener('saved', close);
      profileForm.querySelector('#profile-cancel').onclick = close;
      const focusTarget = focusAvatar
        ? profileForm.querySelector('[name=avatar]:checked')
        : profileForm.querySelector('#profile-name');
      focusTarget?.focus({preventScroll: true});
      editor.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    if (location.hash === '#edit') edit();
    currentEdit = edit;
  }

  let root;
  let currentEdit;
  function render() {
    if (!window.dgitAccount?.client) { renderGuest(root); return; }
    (window.dgitAccount.user ? renderAccount(root) : Promise.resolve(renderGuest(root)))
      .catch(error => { console.error('DGIT profile failed', error); root.replaceChildren(el('p', 'feedback', 'Couldn’t load your profile. Refresh to try again.')); });
  }
  if (page === 'profile') {
    root = shell();
    document.addEventListener('dgit:account', render);
    document.addEventListener('dgit:edit-profile', () => currentEdit?.());
    if (window.dgitAccount?.settled || !window.dgitAccount?.client) render();
  }
}
