// Accounts (#16) and guest progress migration (#17).
// Loaded after app.js, so it shares app.js's `state`, `save` and `openDialog`.
// Progress still lives in localStorage; signing in uploads the guest's progress
// once and merges the account's saved progress back into the browser.

// Course pages keep their checks in 'dgit-course-progress-<id>'; fold them into
// state.courseModuleProgress (indexed by course id - 1), which app.js still reads.
function foldCourseProgress() {
  state.courseModuleProgress ??= {};
  for (let i = 0; i < localStorage.length; i++) {
    const id = localStorage.key(i)?.match(/^dgit-course-progress-(\d+)$/)?.[1];
    if (!id) continue;
    let checks;
    try { checks = JSON.parse(localStorage.getItem(localStorage.key(i)))?.checks; } catch {}
    if (!Array.isArray(checks)) continue;
    const list = state.courseModuleProgress[Number(id) - 1] ??= [];
    for (const n of checks) if (Number.isInteger(n) && !list.includes(n)) list.push(n);
  }
  return state.courseModuleProgress;
}

{
  const config = window.DGIT_SUPABASE;
  const client = window.supabase && config ? window.supabase.createClient(config.url, config.publishableKey) : null;
  const here = () => location.origin + location.pathname + location.search;
  let user = null;
  let authKnown = false;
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
    foldCourseProgress();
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
  const pixelAvatars = {
    "pixel-aliens": "Alien",
    "pixel-balloon-dog-toy": "Balloon dog",
    "pixel-bear": "Bear",
    "pixel-big-beef-burger-food-sanwich": "Burger",
    "pixel-blue-whale-sea-animal": "Blue whale",
    "pixel-buffalo": "Buffalo",
    "pixel-cat": "Cat",
    "pixel-chess-knight": "Chess knight",
    "pixel-chess-pawn": "Chess pawn",
    "pixel-chess-rook": "Chess rook",
    "pixel-clownfish-sea-animal": "Clownfish",
    "pixel-cute-bunny-rabbit-toy": "Bunny",
    "pixel-cute-cat-pet": "Cute cat",
    "pixel-cute-panda-bear-toy": "Panda",
    "pixel-desert-donut": "Donut",
    "pixel-dinosaur-long-neck-plant": "Long-neck dinosaur",
    "pixel-dinosaur-skull-fossil": "Dinosaur fossil",
    "pixel-dinosaur-toy-pteranodon": "Pteranodon",
    "pixel-dinosaur-toy-trex": "T. rex",
    "pixel-dinosaur-toy-triceratop": "Triceratops",
    "pixel-dog": "Dog",
    "pixel-dog-wearing-scarf": "Dog with scarf",
    "pixel-dolphin-sea-animal": "Dolphin",
    "pixel-drugs-cannabis": "Cannabis leaf",
    "pixel-fish-bone": "Fish bone",
    "pixel-flying-honey-bee-insect-animal": "Honey bee",
    "pixel-frog": "Frog",
    "pixel-frog-face": "Frog face",
    "pixel-fruit-cherry": "Cherries",
    "pixel-gorilla": "Gorilla",
    "pixel-green-tea-roll-cake-food-bakery": "Green tea cake",
    "pixel-hand-fuck-middle-finger": "Hand gesture",
    "pixel-jellyfish-sea-animal": "Jellyfish",
    "pixel-octopus-sea-animal": "Octopus",
    "pixel-ox": "Ox",
    "pixel-pixel-art-skeleton-zombie": "Skeleton",
    "pixel-rabbit-1": "Rabbit",
    "pixel-rabbit-2": "Rabbit 2",
    "pixel-sea-shell-item": "Seashell",
    "pixel-sea-turtle-animal": "Sea turtle",
    "pixel-sea-weed-plant": "Seaweed",
    "pixel-shark-animal": "Shark",
    "pixel-starfish-sea": "Starfish",
    "pixel-stool": "Stool"
  };
  const levels = ['New to AI', 'Use it sometimes', 'Use it regularly'];
  const escape = text => String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  let profile = null;

  async function loadProfile() {
    const userId = user?.id;
    if (!userId) return;
    const { data, error } = await client.from('profiles')
      .select('display_name, avatar, avatar_url, track_id, ai_level, daily_goal_min, onboarded_at').eq('id', userId).single();
    if (error) throw error;
    if (user?.id === userId) profile = data;
  }

  function savedSummary() {
    const lessons = [...Object.values(state.completed ?? {}), ...Object.values(foldCourseProgress())]
      .reduce((total, list) => total + list.length, 0);
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    return `${state.xp} XP, ${state.streak ? `a ${state.streak} day streak` : 'no streak yet'} and ${plural(lessons, 'completed lesson')}`;
  }

  const pixelAvatarPath = key => Object.hasOwn(pixelAvatars, key)
    ? 'assets/img/avatars/' + key.slice(6) + '.png'
    : null;
  const isAvatarChoice = key => Object.hasOwn(pixelAvatars, key) || Object.hasOwn(avatars, key);
  function storedPixelAvatar(url) {
    const key = url?.match(/\/((?:pixel-)[a-z0-9-]+)-\d+\.webp$/)?.[1];
    return pixelAvatarPath(key) ? key : null;
  }

  function avatarPickerContents(avatar) {
    const option = (key, label, artwork) => `<label title="${escape(label)}">
      <input type="radio" name="avatar" value="${key}" ${key === avatar ? 'checked' : ''}>
      <span class="avatar-option" aria-hidden="true">${artwork}</span><span class="sr-only">${escape(label)}</span>
    </label>`;
    return `<legend>Choose your profile icon</legend>
      <div class="avatar-icon-options">${Object.entries(pixelAvatars).map(([key, label]) =>
        option(key, label, `<img src="${pixelAvatarPath(key)}" alt="" width="48" height="48">`)).join('')}</div>
      <p class="muted avatar-picker-caption">Classic avatars</p>
      <div class="avatar-icon-options">${Object.entries(avatars).map(([key, emoji]) => option(key, key, emoji)).join('')}</div>`;
  }

  function createAvatarPicker(avatar) {
    const picker = document.createElement('fieldset');
    picker.className = 'avatar-picker';
    picker.innerHTML = avatarPickerContents(avatar);
    return picker;
  }

  // Profile photo or preset avatar, as an element.
  function avatarNode(person, className = 'avatar') {
    const box = document.createElement('span');
    box.className = className;
    const pixelKey = storedPixelAvatar(person?.avatar_url) ?? (person?.avatar_url ? null : person?.avatar);
    const path = pixelAvatarPath(pixelKey);
    if (path || person?.avatar_url) {
      const img = document.createElement('img');
      if (path) img.className = 'avatar-pixel-icon';
      img.src = path ?? person.avatar_url;
      img.alt = '';
      img.loading = 'lazy';
      box.append(img);
    } else box.textContent = avatars[person?.avatar] ?? '🙂';
    return box;
  }

  // Crop to a centred square and re-encode as 256px WebP. Re-encoding also drops EXIF (GPS).
  async function squarePhoto(file, pixelated = false) {
    if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
    if (file.size > 15 * 1024 * 1024) throw new Error('That image is too big. Use one under 15 MB.');
    const bitmap = await createImageBitmap(file).catch(() => { throw new Error('Couldn’t read that image. Try a JPG or PNG.'); });
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = !pixelated;
    context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
    bitmap.close?.();
    const blob = await new Promise(done => canvas.toBlob(done, 'image/webp', 0.85));
    if (!blob || blob.type !== 'image/webp') throw new Error('Your browser can’t prepare this image. Try another browser.');
    return blob;
  }

  async function clearPhotos(keep) {
    const bucket = client.storage.from('avatars');
    const { data } = await bucket.list(user.id, { limit: 100 });
    const old = (data ?? []).map(file => `${user.id}/${file.name}`).filter(path => path !== keep);
    if (old.length) await bucket.remove(old);
  }

  async function storeAvatarImage(blob, filename) {
    const path = `${user.id}/${filename}.webp`;
    const bucket = client.storage.from('avatars');
    const up = await bucket.upload(path, blob, { contentType: 'image/webp', cacheControl: '31536000' });
    if (up.error) throw new Error('Upload failed. Try again.');
    const url = bucket.getPublicUrl(path).data.publicUrl;
    return {path, url};
  }

  async function storePixelAvatar(key) {
    const response = await fetch(pixelAvatarPath(key));
    if (!response.ok) throw new Error('Couldn’t load the selected icon. Try again.');
    const blob = await squarePhoto(await response.blob(), true);
    return storeAvatarImage(blob, `${key}-${Date.now()}`);
  }

  async function uploadPhoto(file) {
    const blob = await squarePhoto(file);
    const {path, url} = await storeAvatarImage(blob, String(Date.now()));
    const bucket = client.storage.from('avatars');
    const { error } = await client.from('profiles').update({ avatar_url: url }).eq('id', user.id);
    if (error) { await bucket.remove([path]); throw new Error('Couldn’t save your photo. Try again.'); }
    profile.avatar_url = url;
    clearPhotos(path).catch(error => console.error('DGIT old photo cleanup failed', error));
    renderAccountButton();
    return url;
  }

  async function removePhoto() {
    const { error } = await client.from('profiles').update({ avatar_url: null }).eq('id', user.id);
    if (error) throw new Error('Couldn’t remove your photo. Try again.');
    profile.avatar_url = null;
    clearPhotos().catch(error => console.error('DGIT photo cleanup failed', error));
    renderAccountButton();
  }

  const chips = (name, options, current) => `<div class="choice-chips">${options.map(([value, label]) =>
    `<label><input type="radio" name="${name}" value="${escape(value)}" ${String(value) === String(current) ? 'checked' : ''} required><span>${escape(label)}</span></label>`).join('')}</div>`;

  // The profile form: the welcome step after the first sign-in (in a dialog) and
  // "Edit profile" on the profile page (inline). Saves straight to the account.
  function profileForm(welcome) {
    const track = profile.track_id && roles[profile.track_id] ? profile.track_id : getRole(state.role);
    const level = profile.ai_level ?? (levels.includes(state.level) ? state.level : levels[0]);
    const goal = profile.daily_goal_min ?? (state.goal === 10 ? 10 : 5);
    const savedPixel = storedPixelAvatar(profile.avatar_url);
    const avatar = savedPixel ?? (isAvatarChoice(profile.avatar) ? profile.avatar
      : isAvatarChoice(state.guestAvatar) ? state.guestAvatar : 'fox');
    let useIcon = !profile.avatar_url || Boolean(savedPixel);
    const form = document.createElement('form');
    form.className = 'profile-form';
    form.noValidate = true;
    form.innerHTML = `
      <div class="photo-row">
        <span class="avatar avatar-xl" id="photo-preview"></span>
        <div class="photo-actions">
          <strong>Profile photo</strong>
          <div class="actions">
            <label class="btn" for="photo-input">Upload photo</label>
            <input class="sr-only" id="photo-input" type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/*">
            <button class="link-button" id="photo-remove" type="button">Remove photo</button>
          </div>
          <p class="muted" id="photo-status" role="status">Square crop, shown on your profile and the leaderboard.</p>
        </div>
      </div>
      <fieldset class="avatar-picker">${avatarPickerContents(avatar)}</fieldset>
      <div class="field">
        <label for="profile-name">Display name</label>
        <input id="profile-name" name="display_name" required minlength="2" maxlength="40" autocomplete="nickname" value="${escape(profile.display_name)}">
        <p class="muted">Shown on the leaderboard. A nickname is fine.</p>
      </div>
      <fieldset><legend>Your track</legend>${chips('track_id', Object.entries(roles).map(([id, item]) => [id, item.name]), track)}</fieldset>
      <fieldset><legend>How much do you use AI?</legend>${chips('ai_level', levels.map(item => [item, item]), level)}</fieldset>
      <fieldset><legend>Daily goal</legend>${chips('daily_goal_min', [[5, '5 min'], [10, '10 min']], goal)}</fieldset>
      ${welcome && needsPassword() ? `<div class="field">
        <label for="welcome-password">Create a password</label>
        <input id="welcome-password" name="password" type="password" autocomplete="new-password" required>
        <label for="welcome-confirm">Type it again</label>
        <input id="welcome-confirm" name="confirm" type="password" autocomplete="new-password" required>
        <p class="muted">${passwordRule} Next time you can sign in with your email and password.</p>
      </div>` : ''}
      <div class="actions form-actions">
        <button class="btn primary" type="submit">${welcome ? 'Save and continue' : 'Save changes'}</button>
        ${welcome ? '' : '<button class="btn" type="button" id="profile-cancel">Cancel</button>'}
      </div>
      <p class="feedback" role="status" id="profile-status"></p>`;

    const preview = form.querySelector('#photo-preview');
    const photoStatus = form.querySelector('#photo-status');
    const removeButton = form.querySelector('#photo-remove');
    const showPhoto = () => {
      const chosen = form.querySelector('[name=avatar]:checked')?.value ?? avatar;
      preview.replaceChildren(...avatarNode({ avatar: chosen, avatar_url: useIcon ? null : profile.avatar_url }).childNodes);
      removeButton.hidden = !profile.avatar_url || Boolean(storedPixelAvatar(profile.avatar_url));
    };
    const chooseIcon = () => {
      useIcon = true;
      photoStatus.textContent = profile.avatar_url && !storedPixelAvatar(profile.avatar_url)
        ? 'Save your profile to replace your current photo with this icon.'
        : 'Icon selected. Save your profile to apply it.';
      showPhoto();
    };
    showPhoto();
    form.querySelectorAll('[name=avatar]').forEach(input => {
      input.addEventListener('change', chooseIcon);
      input.addEventListener('click', chooseIcon);
    });
    form.querySelector('#photo-input').onchange = async event => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      if (!file) return;
      photoStatus.textContent = 'Uploading…';
      preview.classList.add('busy');
      try {
        await uploadPhoto(file);
        useIcon = false;
        photoStatus.textContent = 'Photo saved.';
      } catch (error) {
        photoStatus.textContent = error.message;
      } finally {
        preview.classList.remove('busy');
        showPhoto();
      }
    };
    removeButton.onclick = async () => {
      try { await removePhoto(); useIcon = true; photoStatus.textContent = 'Photo removed.'; }
      catch (error) { photoStatus.textContent = error.message; }
      showPhoto();
    };

    form.onsubmit = async event => {
      event.preventDefault();
      const data = new FormData(form);
      const chosen = data.get('avatar') ?? avatar;
      const changes = {
        display_name: (data.get('display_name') ?? '').trim(),
        track_id: data.get('track_id'),
        ai_level: data.get('ai_level'),
        daily_goal_min: Number(data.get('daily_goal_min'))
      };
      const status = form.querySelector('#profile-status');
      if (changes.display_name.length < 2) { status.textContent = 'Use at least 2 characters for your name.'; form.querySelector('#profile-name').focus(); return; }
      if (!profile.onboarded_at) changes.onboarded_at = new Date().toISOString();
      const newPassword = form.querySelector('#welcome-password');
      if (newPassword) {
        if (!passwordOk(newPassword.value)) { status.textContent = passwordRule; newPassword.focus(); return; }
        if (newPassword.value !== form.querySelector('#welcome-confirm').value) { status.textContent = 'The two passwords don’t match.'; return; }
      }
      const submit = form.querySelector('[type=submit]');
      submit.disabled = true;
      status.textContent = 'Saving…';
      if (newPassword) {
        const saved = await savePassword(newPassword.value);
        if (saved.error) {
          status.textContent = saved.error.code === 'weak_password' ? passwordRule : 'Couldn’t save your password. Try again.';
          submit.disabled = false;
          return;
        }
        if (saved.data?.user) user = saved.data.user;
      }
      let uploaded;
      const previousPhoto = profile.avatar_url;
      try {
        if (useIcon && pixelAvatarPath(chosen)) {
          // The current database accepts legacy avatars and the existing photo URL.
          // Store the pixel icon as a profile image instead of requiring new database values.
          changes.avatar = Object.hasOwn(avatars, profile.avatar) ? profile.avatar : 'fox';
          if (storedPixelAvatar(previousPhoto) !== chosen) {
            uploaded = await storePixelAvatar(chosen);
            changes.avatar_url = uploaded.url;
          }
        } else if (useIcon) {
          changes.avatar = Object.hasOwn(avatars, chosen) ? chosen : 'fox';
          changes.avatar_url = null;
        }
        const { error } = await client.from('profiles').update(changes).eq('id', user.id);
        if (error) throw new Error('Couldn’t save your profile. Try again.');
      } catch (error) {
        if (uploaded) await client.storage.from('avatars').remove([uploaded.path]).catch(() => {});
        status.textContent = error.message;
        submit.disabled = false;
        return;
      }
      Object.assign(profile, changes);
      if (uploaded || (previousPhoto && changes.avatar_url === null)) {
        clearPhotos(uploaded?.path).catch(error => console.error('DGIT old photo cleanup failed', error));
      }
      renderAccountButton();
      const setupChanged = state.role !== changes.track_id || state.level !== changes.ai_level || state.goal !== changes.daily_goal_min;
      Object.assign(state, { role: changes.track_id, level: changes.ai_level, goal: changes.daily_goal_min, started: true });
      save();
      form.dispatchEvent(new CustomEvent('saved', { detail: { setupChanged } }));
    };
    return form;
  }

  // Welcome step after the first sign-in.
  function profilePanel(welcome) {
    if (dialog.open) dialog.close();
    openDialog(`<p class="eyebrow">${welcome ? 'Welcome to DGIT' : 'Your profile'}</p>
      <h3>${welcome ? 'Set up your profile' : 'Edit your profile'}</h3>
      ${welcome ? `<p class="muted">Saved to your account: ${escape(savedSummary())}.</p>` : ''}`);
    dialog.classList.add('wide');
    dialog.addEventListener('close', () => dialog.classList.remove('wide'), { once: true });
    const form = profileForm(welcome);
    dialog.append(form);
    form.querySelector('#profile-cancel')?.addEventListener('click', () => dialog.close());
    // Email-link accounts can't skip the welcome step while they still need a password.
    if (welcome && needsPassword()) {
      dialog.querySelector('.close')?.remove();
      const keep = event => { if (dialog.querySelector('#welcome-password')) event.preventDefault(); };
      dialog.addEventListener('cancel', keep);
      dialog.addEventListener('close', () => dialog.removeEventListener('cancel', keep), { once: true });
    }
    form.addEventListener('saved', event => {
      dialog.close();
      if (page === 'profile' || (event.detail.setupChanged && ['learn', 'start', 'practice'].includes(page))) location.reload();
      else renderAccountButton();
    });
  }

  // "Edit profile": inline on the profile page, which opens it from #edit.
  function editProfile() {
    if (page !== 'profile') { location.href = 'profile.html#edit'; return; }
    document.dispatchEvent(new CustomEvent('dgit:edit-profile'));
  }

  function accountPanel() {
    openDialog(`<p class="eyebrow">Your account</p>
      <h3 class="account-title"><span id="account-avatar"></span>${escape(profile?.display_name ?? 'Signed in')}</h3>
      <p class="muted">Signed in as ${escape(user.email ?? 'your account')}.</p>
      <a class="btn primary" href="profile.html">View profile</a>
      <button class="btn" id="edit-profile" type="button">Edit profile</button>
      <button class="btn" id="sign-out" type="button">Sign out</button>`);
    dialog.querySelector('#account-avatar').replaceWith(avatarNode(profile));
    dialog.querySelector('#edit-profile').onclick = () => { dialog.close(); editProfile(); };
    dialog.querySelector('#sign-out').onclick = signOut;
  }

  async function afterSignIn() {
    if (await syncAfterSignIn()) return;
    await loadProfile();
    if (!profile) return;
    renderAccountButton();
    if (!profile.onboarded_at) profilePanel(true);
    else if (needsPassword()) passwordPanel('required');
    pageFeatures();
    announce();
  }

  async function signOut() {
    try { localStorage.removeItem(headerAccountCacheKey); } catch {}
    await client.auth.signOut().catch(() => {});
    // The next person on this browser starts as a new guest.
    const { dark } = state;
    localStorage.removeItem('dgit-playbook');
    localStorage.setItem('dgit-playbook', JSON.stringify({ dark }));
    location.reload();
  }

  function signInPanel(title, intro, sheet = false) {
    const progress = sheet ? `<div class="stats"><span class="chip">${pixelIcon('xp.svg')} <b class="pixel-num">${state.xp}</b> XP</span><span class="chip">${pixelIcon('streak.svg')} ${state.streak ? `<b class="pixel-num">${state.streak}</b> day streak` : 'Start your streak today'}</span><span class="chip">${pixelIcon('heart.png')} ${state.hearts} hearts</span></div>` : '';
    openDialog(`<p class="eyebrow">${sheet ? 'Lesson 1 complete' : 'Your account'}</p><h3>${title}</h3><p class="muted">${intro}</p>${progress}
      <button class="btn primary" id="google-sign-in" type="button">Continue with Google</button>
      <form id="email-sign-in" novalidate>
        <p class="auth-or">or use your email</p>
        <label for="sign-in-email">Email</label>
        <input id="sign-in-email" name="email" type="email" autocomplete="email" required>
        <label for="sign-in-password">Password</label>
        <input id="sign-in-password" name="password" type="password" autocomplete="current-password">
        <div class="actions"><button class="btn primary" type="submit" data-mode="sign-in">Sign in</button>
          <button class="btn" type="submit" data-mode="sign-up">Create account</button></div>
        <p class="auth-links"><button type="button" class="link-button" id="forgot-password">Forgot password?</button> ·
          <button type="button" class="link-button" id="magic-link">Email me a sign-in link instead</button></p>
      </form>
      <p class="feedback" role="status" id="sign-in-status"></p>
      ${sheet ? '<form method="dialog"><button class="btn later">Maybe later</button></form>' : ''}`);
    if (sheet) {
      dialog.classList.add('sheet');
      // The lesson dialog's own close event can arrive after the sheet opens, so ignore it.
      dialog.addEventListener('close', function unsheet() {
        if (dialog.open) return;
        dialog.classList.remove('sheet');
        dialog.removeEventListener('close', unsheet);
      });
    }
    const status = dialog.querySelector('#sign-in-status');
    dialog.querySelector('#google-sign-in').onclick = async () => {
      const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: here() } });
      if (error) status.textContent = 'Google sign-in is not available right now. Try email instead.';
    };
    const form = dialog.querySelector('#email-sign-in');
    const say = text => { status.textContent = text; };
    const busy = on => form.querySelectorAll('button').forEach(button => { button.disabled = on; });
    const fields = () => ({ email: form.email.value.trim(), password: form.password.value });
    const emailOk = email => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
    const tooMany = error => error?.status === 429 ? 'Too many tries. Wait a few minutes and try again.' : null;

    form.onsubmit = async event => {
      event.preventDefault();
      const mode = event.submitter?.dataset.mode ?? 'sign-in';
      const { email, password } = fields();
      if (!emailOk(email)) { say('Enter your email address.'); form.email.focus(); return; }
      if (mode === 'sign-up' && !passwordOk(password)) { say(passwordRule); form.password.focus(); return; }
      if (!password) { say('Enter your password, or use “Email me a sign-in link instead”.'); form.password.focus(); return; }
      busy(true);
      say(mode === 'sign-up' ? 'Creating your account…' : 'Signing in…');
      if (mode === 'sign-in') {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (!error) { dialog.close(); return; }
        say(tooMany(error) ?? (error.code === 'email_not_confirmed'
          ? 'Confirm your email first: open the link we sent you.'
          : 'Wrong email or password. If you signed up with Google or an email link, use those, or set a password with “Forgot password?”.'));
      } else {
        const { data, error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: here(), data: { has_password: true } } });
        if (error) say(tooMany(error) ?? (error.code === 'weak_password' ? passwordRule : 'That didn’t work. Check the address and try again.'));
        else if (data.session) { dialog.close(); return; }
        else if (data.user && !data.user.identities?.length) say('There’s already an account with this email. Sign in, or use “Forgot password?”.');
        else say('Check your inbox and open the link to confirm your email. Then you’re in.');
      }
      busy(false);
    };
    form.querySelector('#forgot-password').onclick = async () => {
      const { email } = fields();
      if (!emailOk(email)) { say('Enter your email above, then press “Forgot password?” again.'); form.email.focus(); return; }
      busy(true);
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: new URL('profile.html', location.href).href });
      say(tooMany(error) ?? 'If there’s an account for that email, we’ve sent a link to choose a new password.');
      busy(false);
    };
    form.querySelector('#magic-link').onclick = async () => {
      const { email } = fields();
      if (!emailOk(email)) { say('Enter your email above first.'); form.email.focus(); return; }
      busy(true);
      say('Sending…');
      const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: here() } });
      say(tooMany(error) ?? (error ? 'That didn’t work. Check the address and try again.' : 'Check your inbox for a sign-in link. Open it in this browser.'));
      busy(false);
    };
  }

  // Passwords: at least 8 characters with letters and digits (matches the Supabase auth setting).
  const passwordRule = 'Use at least 8 characters, with letters and numbers.';
  const passwordOk = value => value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value);

  // Email-link accounts must create a password. Google accounts don't need one.
  // Supabase doesn't say whether an account has a password, so we record has_password ourselves.
  function needsPassword() {
    const providers = user?.app_metadata?.providers ?? [user?.app_metadata?.provider];
    return Boolean(user) && providers.includes('email') && !providers.includes('google') && !user.user_metadata?.has_password;
  }
  const savePassword = password => client.auth.updateUser({ password, data: { has_password: true } });

  // mode: 'change' (profile page), 'recovery' (Forgot password link) or 'required' (email-link account).
  function passwordPanel(mode) {
    if (dialog.open) dialog.close();
    const title = { change: 'Set or change your password', recovery: 'Choose a new password', required: 'Create a password' }[mode];
    openDialog(`<p class="eyebrow">Your account</p><h3>${title}</h3>
      ${mode === 'required' ? '<p class="muted">You signed in with an email link. Create a password so you can sign in with your email and password next time.</p>' : ''}
      <form id="password-form" class="profile-form" novalidate>
        <label for="new-password">New password</label>
        <input id="new-password" name="password" type="password" autocomplete="new-password" autofocus>
        <label for="confirm-password">Type it again</label>
        <input id="confirm-password" name="confirm" type="password" autocomplete="new-password">
        <p class="muted">${passwordRule}</p>
        <button class="btn primary" type="submit">Save password</button>
        <p class="feedback" role="status" id="password-status"></p>
      </form>`);
    const form = dialog.querySelector('#password-form');
    const status = form.querySelector('#password-status');
    form.onsubmit = async event => {
      event.preventDefault();
      const password = form.password.value;
      if (!passwordOk(password)) { status.textContent = passwordRule; return; }
      if (password !== form.confirm.value) { status.textContent = 'The two passwords don’t match.'; return; }
      form.querySelector('[type=submit]').disabled = true;
      const { data, error } = await savePassword(password);
      form.querySelector('[type=submit]').disabled = false;
      if (error) {
        status.textContent = error.code === 'same_password' ? 'That’s your current password. Choose a new one.'
          : error.code === 'weak_password' ? passwordRule : 'Couldn’t save. Try again.';
        return;
      }
      if (data?.user) user = data.user;
      status.textContent = 'Password saved. You can now sign in with your email and password.';
      required = false;
      setTimeout(() => dialog.close(), 1200);
    };
    // A required password can't be dismissed.
    let required = mode === 'required';
    if (required) {
      dialog.querySelector('.close')?.remove();
      dialog.addEventListener('cancel', event => { if (required) event.preventDefault(); });
    }
  }

  function renderAccountButton() {
    const control = document.querySelector('header #account');
    if (!control) return;
    const userId = authKnown ? user?.id : state.syncedFor;
    let appearance = readHeaderAccount(userId);
    if (user && profile) {
      const avatar = avatarNode(profile);
      const image = avatar.querySelector('img');
      appearance = {
        userId: user.id,
        name: profile.display_name ?? 'Account',
        src: image?.getAttribute('src') ?? null,
        pixel: Boolean(image?.classList.contains('avatar-pixel-icon')),
        text: avatar.textContent
      };
      try { localStorage.setItem(headerAccountCacheKey, JSON.stringify(appearance)); } catch {}
    }
    paintHeaderAccount(control, appearance, Boolean(userId));
    control.disabled = !authKnown;
    control.title = user?.email ? 'Signed in as ' + user.email : '';
    control.onclick = user ? accountPanel : () => signInPanel('Sign in', 'Keep your XP, streak and saved prompts on every device.');
  }

  // Called by app.js after Lesson 1. Returns true if it showed the sign-up panel.
  // Tells page scripts (profile.js) that sign-in has settled: detail.user is null for guests.
  let settled = false;
  function announce() {
    settled = true;
    document.dispatchEvent(new CustomEvent('dgit:account', { detail: { user } }));
  }

  window.dgitAccount = {
    client,
    avatars,
    get user() { return user; },
    get profile() { return profile; },
    get settled() { return settled; },
    editProfile,
    avatarNode,
    createAvatarPicker,
    isAvatarChoice,
    profileForm,
    changePassword: () => passwordPanel('change'),
    signIn: () => signInPanel('Sign in', 'Keep your XP, streak and saved prompts on every device.'),
    signOut,
    // Deletes the account and everything in it (delete-account Edge Function).
    async deleteAccount() {
      const { error } = await client.functions.invoke('delete-account', { body: { confirm: 'DELETE' } });
      if (error) return (await error.context?.json?.().catch(() => null))?.error ?? { message: 'Something went wrong. Try again.' };
      await signOut();
      return null;
    },

    // Called by app.js after any lesson is finished.
    lessonCompleted() {
      if (!client) return;
      sendFunnelEvents().catch(error => console.error('DGIT analytics failed', error));
    },

    // #24: shown once, after the first lesson, to signed-out learners.
    offerSave() {
      if (!client || user || state.saveOffered) return false;
      state.saveOffered = true;
      save();
      signInPanel('Save your +20 XP & streak', 'Sign up with Google or email so your progress is never lost. Everything you’ve done so far comes with you.', true);
      return true;
    },

    // Multiple-choice answers from app.js and course.js. Signed-in learners only: the server
    // checks the answer and keeps XP, hearts, streak and completions (submit_attempt).
    async answered(lessonId, choice) {
      if (!client || !user) return;
      const now = new Date();
      const localDay = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
      const { data, error } = await client.rpc('submit_attempt', { lesson_id: lessonId, kind: 'multiple_choice', answer: { choice }, local_day: localDay });
      if (error || !data?.stats) { if (error) console.error('DGIT answer not saved', error.message); return; }
      Object.assign(state, {
        xp: data.stats.xp,
        hearts: data.stats.hearts,
        streak: data.stats.streak,
        lastDay: toDayKey(data.stats.last_active_day) ?? state.lastDay
      });
      if (data.lesson_completed) mergeCompletions([lessonId]);
      save();
      if (data.lesson_completed) addLearnExtras().catch(() => {});
    },

    // AI grading (grade-prompt). Resolves to the server's result, or { error: { code, message } }.
    async gradePrompt(lessonId, prompt) {
      if (!client || !user) return { error: { code: 'not_authenticated', message: 'Sign in to get your prompt graded.' } };
      const now = new Date();
      const localDay = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
      const { data, error } = await client.functions.invoke('grade-prompt', { body: { lesson_id: lessonId, prompt, local_day: localDay } });
      const result = error ? await error.context?.json?.().catch(() => null) : data;
      if (!result) return { error: { code: 'server_error', message: 'Something went wrong. Try again.' } };
      if (result.stats) {
        Object.assign(state, {
          xp: result.stats.xp,
          hearts: result.stats.hearts,
          streak: result.stats.streak,
          lastDay: toDayKey(result.stats.last_active_day) ?? state.lastDay
        });
        if (result.lesson_completed) mergeCompletions([lessonId]);
        save();
      }
      return result;
    }
  };

  // Funnel analytics (#36). Worked out from saved progress, so an event is still sent when the
  // page changes straight after it (the start page jumps to Learn). Guests only: sign-up is
  // recorded by the database. Sends no personal details.
  async function sendFunnelEvents() {
    if (user) return;
    const lessonDone = [...Object.values(state.completed ?? {}), ...Object.values(foldCourseProgress())].some(list => list.length);
    const due = [state.started && 'role_picked', lessonDone && 'lesson1_completed']
      .filter(name => name && !(state.sentEvents ?? []).includes(name));
    if (!due.length) return;
    const guestId = await ensureGuestId();
    for (const name of due) {
      const { error } = await client.rpc('log_event', { p_name: name, p_guest_id: guestId, p_props: { role: state.role } });
      if (error) return;
      state.sentEvents = [...(state.sentEvents ?? []), name];
      save();
    }
  }

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  // Practice page: starter prompts from the Vault (#29).
  async function addStarterPrompts() {
    const vaultPanel = document.querySelector('#vault')?.closest('section');
    if (!vaultPanel || document.querySelector('#starter-prompts')) return;
    const { data, error } = await client.from('vault_prompts')
      .select('title, body').is('user_id', null).eq('track_id', roleKey).order('title');
    if (error || !data.length) return;
    const section = el('section', 'panel');
    section.id = 'starter-prompts';
    section.append(el('h2', '', 'Starter prompts'),
      el('p', 'muted', `Ready-made ${role.name} prompts. Replace the [brackets] with your own details.`));
    for (const item of data) {
      const card = el('article', 'card');
      const use = el('button', 'btn', 'Use this prompt');
      use.type = 'button';
      use.onclick = () => { const box = document.querySelector('#prompt'); box.value = item.body; box.focus(); };
      card.append(el('h3', '', item.title), el('p', '', item.body), use);
      section.append(card);
    }
    vaultPanel.before(section);
  }

  // Practice page: save to the account's Vault too when signed in (#29).
  function syncVaultSaves() {
    const saveButton = document.querySelector('#save-prompt');
    if (!saveButton || saveButton.dataset.synced) return;
    saveButton.dataset.synced = 'yes';
    saveButton.addEventListener('click', async () => {
      const body = document.querySelector('#prompt').value.trim();
      if (!user || !body || state.vault[0] !== body) return;
      const existing = await client.from('vault_prompts').select('id').eq('user_id', user.id).eq('body', body).limit(1);
      if (existing.error || existing.data.length) return;
      const { error } = await client.from('vault_prompts').insert({ user_id: user.id, track_id: roleKey, body });
      if (error) document.querySelector('#vault-status').textContent = 'Saved in this browser, but not to your account. Your vault may be full (500 prompts).';
    });
  }

  // Practice page: AI feedback on the prompt (#21, hearts and limits #23).
  function addGradeButton() {
    const actions = document.querySelector('#save-prompt')?.parentElement;
    if (!actions || document.querySelector('#grade-prompt')) return;
    const gradeButton = el('button', 'btn', 'Get AI feedback');
    gradeButton.id = 'grade-prompt';
    gradeButton.type = 'button';
    const result = el('div', 'grade-result');
    result.setAttribute('role', 'status');
    actions.after(result);
    actions.prepend(gradeButton);
    gradeButton.onclick = async () => {
      const box = document.querySelector('#prompt');
      const text = box.value.trim();
      if (!user) { signInPanel('Sign in for AI feedback', 'AI feedback is for signed-in learners. Your progress comes with you.'); return; }
      if (!text) { result.replaceChildren(el('p', 'feedback', 'Write a prompt first.')); box.focus(); return; }
      const done = state.completed[roleKey] ?? [];
      // Grade against the learner's next lesson, in their playbook's chapter order.
      const order = buildPlaybook(roleKey, state.level).chapters.map(chapter => chapter.index);
      const index = order.find(i => !done.includes(i)) ?? order[0];
      const lessonId = `${roleKey}-${index + 1}`;
      gradeButton.disabled = true;
      result.replaceChildren(el('p', 'muted', 'Grading your prompt…'));
      const reply = await window.dgitAccount.gradePrompt(lessonId, text);
      gradeButton.disabled = false;
      if (reply.error) {
        const hearts = reply.stats ? ` Hearts: ${reply.stats.hearts} of 5.` : '';
        result.replaceChildren(el('p', 'feedback', (reply.error.message ?? 'Something went wrong. Try again.') + hearts));
        return;
      }
      const heading = el('h3', '', `${reply.score} / 100 · ${reply.passed ? 'Passed' : 'Not yet'}`);
      const summary = el('p', 'muted', reply.passed
        ? (reply.xp_awarded ? `+${reply.xp_awarded} XP. ${role.modules[index]?.title ?? 'Lesson'} complete.` : 'Nice work.')
        : `You lost a heart. Hearts: ${reply.stats.hearts} of 5.`);
      const list = (title, items) => {
        if (!items?.length) return [];
        const ul = el('ul');
        items.forEach(item => ul.append(el('li', '', item)));
        return [el('strong', '', title), ul];
      };
      result.replaceChildren(heading, summary,
        ...list('What works', reply.feedback?.strengths), ...list('To improve', reply.feedback?.improvements));
    };
  }

  // Leaderboard page: the weekly leaderboard (#31) and trophies (#34), below the local XP panel.
  async function addLearnExtras() {
    if (page !== 'leaderboard') return;
    let extras = document.querySelector('#learn-extras');
    if (!extras) {
      extras = el('div');
      extras.id = 'learn-extras';
      (main.querySelector('.page') ?? main).append(extras);
      [...main.querySelectorAll('p.muted')].find(p => p.textContent.includes('aren’t available'))?.remove();
    }
    const [board, trophies] = await Promise.all([
      client.rpc('get_leaderboard', { p_limit: 10 }),
      user ? client.rpc('my_trophies') : Promise.resolve({ data: null })
    ]);
    extras.replaceChildren();
    if (trophies.data?.length) {
      const section = el('section', 'panel');
      const earned = trophies.data.filter(t => t.earned_at).length;
      section.append(el('h2', '', 'Trophies'), el('p', 'muted', `${earned} of ${trophies.data.length} earned`));
      const grid = el('div', 'trophies');
      for (const t of trophies.data) {
        const item = el('div', `trophy ${t.earned_at ? 'earned' : 'locked'}`);
        item.append(el('span', 'trophy-icon', t.icon), el('strong', '', t.name), el('span', 'muted', t.description));
        item.title = t.earned_at ? `Earned ${new Date(t.earned_at).toLocaleDateString()}` : 'Not earned yet';
        grid.append(item);
      }
      section.append(grid);
      extras.append(section);
    }
    if (!board.error) {
      const section = el('section', 'panel');
      section.append(el('h2', '', 'This week’s leaderboard'));
      if (!board.data.length) section.append(el('p', 'muted', 'No XP earned this week yet. Be the first.'));
      else {
        const list = el('ol', 'leaderboard');
        for (const row of board.data) {
          const item = el('li', row.is_me ? 'me' : '');
          const who = el('span', 'who');
          who.append(avatarNode(row), el('span', '', `${row.display_name}${row.is_me ? ' (you)' : ''}`));
          item.append(el('span', 'rank', `#${row.rank}`), who, el('span', 'xp', `${row.xp} XP`));
          list.append(item);
        }
        section.append(list);
      }
      if (!user) section.append(el('p', 'muted', 'Sign in to join the leaderboard and collect trophies.'));
      extras.append(section);
    }
  }

  function pageFeatures() {
    if (page === 'practice') { addStarterPrompts(); syncVaultSaves(); addGradeButton(); }
    addLearnExtras().catch(error => console.error('DGIT learn extras failed', error));
    sendFunnelEvents().catch(error => console.error('DGIT analytics failed', error));
  }

  if (client) {
    renderAccountButton();
    client.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      if (user?.id !== nextUser?.id) profile = null;
      user = nextUser;
      authKnown = true;
      if (!user) {
        try { localStorage.removeItem(headerAccountCacheKey); } catch {}
      }
      if (event === 'PASSWORD_RECOVERY') setTimeout(() => passwordPanel('recovery'), 0);
      if (!user) profile = null;
      renderAccountButton();
      // Supabase advises against awaiting other calls inside this callback.
      if (user && !syncing) setTimeout(() => {
        syncing ??= afterSignIn()
          .catch(error => console.error('DGIT sign-in sync failed', error))
          .finally(() => { syncing = null; });
      }, 0);
      else if (event === 'INITIAL_SESSION') {
        ensureGuestId().catch(error => console.error('DGIT guest id failed', error));
        pageFeatures();
        announce();
      }
    });
  }
}
