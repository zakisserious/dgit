const courseNumber = Number(query.get('id'));
const requestedCourse = courseCatalog.find(item => item.id === courseNumber);
const course = requestedCourse ?? courseCatalog[0];
const courseIndex = course.id - 1;
const lessons = courseLessons[courseIndex];
const guide = courseGuide.courses[courseIndex];
const catalogLink = button('tracks.html#course-' + course.id, 'Back to the curriculum');
let passed;
let selected;
document.title = course.title + ' | DGIT';

function addCertificatePetals() {
  const field = document.createElement('div');
  field.className = 'certificate-petal-field';
  field.setAttribute('aria-hidden', 'true');
  const randomBetween = (min, max) => min + Math.random() * (max - min);
  field.innerHTML = Array.from({length: 38}, (_, index) => {
    const direction = index % 5 === 0 ? -1 : 1;
    const travel = randomBetween(18, 56) * direction;
    const start = randomBetween(direction < 0 ? 0 : -42, direction < 0 ? 142 : 100);
    const duration = randomBetween(12, 25);
    const spin = randomBetween(3, 7);
    return `<span class="certificate-petal-drift" style="--petal-start:${start.toFixed(1)}%;--petal-travel:${travel.toFixed(1)}vw;--petal-sway:${randomBetween(12, 56).toFixed(1)}px;--petal-duration:${duration.toFixed(1)}s;--petal-delay:-${randomBetween(0, duration).toFixed(1)}s;--petal-size:${randomBetween(8, 17).toFixed(1)}px;--petal-spin:${spin.toFixed(1)}s;--petal-opacity:${randomBetween(.4, .85).toFixed(2)}"><span class="certificate-petal"></span></span>`;
  }).join('');
  document.body.append(field);
}

function waitForCertificateArtwork(container) {
  const pending = new Set(container.querySelectorAll('img'));
  let timeout;
  const ready = Promise.all([...pending].map(async image => {
    try {
      if (image.decode) {
        await image.decode();
      } else if (!image.complete) {
        await new Promise((resolve, reject) => {
          image.addEventListener('load', resolve, {once: true});
          image.addEventListener('error', reject, {once: true});
        });
      }
      if (!image.naturalWidth) image.hidden = true;
    } catch {
      image.hidden = true;
    } finally {
      pending.delete(image);
    }
  }));
  const deadline = new Promise(resolve => {
    timeout = setTimeout(() => {
      // Avoid a late-loading image appearing after the certificate has been revealed.
      for (const image of pending) image.hidden = true;
      resolve();
    }, 60000);
  });
  return Promise.race([ready, deadline]).finally(() => clearTimeout(timeout));
}

function waitForCertificateFont(specification, fallbackClass) {
  const useFallback = () => document.documentElement.classList.add(fallbackClass);
  if (!document.fonts?.load) {
    useFallback();
    return Promise.resolve();
  }
  let timeout;
  const deadline = new Promise(resolve => {
    timeout = setTimeout(() => {
      useFallback();
      resolve();
    }, 8000);
  });
  const loaded = document.fonts.load(specification)
    .then(faces => { if (!faces.length) useFallback(); }, useFallback);
  return Promise.race([loaded, deadline]).finally(() => clearTimeout(timeout));
}

function renderCourseCertificate() {
  const historyLink = button('progression.html', 'Back to course progression');
  if (!requestedCourse) {
    main.innerHTML = pageShell(`<h1>Certificate unavailable</h1><p class="lede">Choose a completed course from your course progression.</p>${historyLink}`, true);
    return;
  }

  const progress = getCourseProgress(course);
  const courseLink = button('course.html?id=' + course.id, 'Open course');
  if (!courseIsComplete(course, progress)) {
    main.innerHTML = pageShell(`<h1>Certificate unavailable</h1><p class="lede">${course.title}</p>
      <p>Certificates unlock when all understanding checks in a self-paced course are complete.</p>
      <div class="actions certificate-actions">${courseLink}${historyLink}</div>`, true);
    return;
  }

  document.title = 'Certificate of completion | ' + course.title + ' | DGIT';
  document.body.classList.add('printing-certificate');
  main.innerHTML = pageShell(`<div class="actions certificate-actions">${historyLink}${courseLink}
      <button type="button" class="btn primary" id="print-certificate">Print certificate</button></div>
    <div class="certificate-display">
      <img class="certificate-blossom certificate-blossom-top" src="assets/img/certificate-blossom.png" alt="" aria-hidden="true">
      <img class="certificate-blossom certificate-blossom-bottom" src="assets/img/certificate-blossom.png" alt="" aria-hidden="true">
      <article class="course-certificate" aria-labelledby="certificate-heading">
      <div class="certificate-emblems"><img src="assets/img/dgit-logo-transparent.png" alt="" width="84" height="57">${pixelIcon('certificate.png')}</div>
      <p class="eyebrow">DGIT</p>
      <h1 id="certificate-heading">Certificate of completion</h1>
      <h2>${course.title}</h2>
      <p>All ${progress.checks.length} understanding checks passed.</p>
      ${progress.completedAt ? `<p>Completed ${courseCompletionDate(progress.completedAt)}</p>` : ''}
      <p class="certificate-icon-credit"><a href="https://streamlinehq.com">Icons by Streamline</a></p>
      </article>
    </div>`, true);
  main.querySelector('#print-certificate').onclick = () => window.print();
  addCertificatePetals();
}

function renderCoursePreview() {
  main.innerHTML = pageShell(`${catalogLink}
    <div class="course-title">${intro('Course outline · ' + course.level, course.title, course.description)}</div>
    <section class="panel" aria-labelledby="module-heading">
      <h2 id="module-heading">Modules</h2>
      <ol class="course-preview-modules">${course.modules.map(module => `
        <li><h3>${module.title}</h3><p>${module.topics}</p>
        ${module.tools ? `<p class="muted">Tools and examples · ${module.tools}</p>` : ''}</li>`).join('')}
      </ol>
    </section>
    <section class="panel" aria-labelledby="project-heading">
      <h2 id="project-heading">Final project</h2>
      <p>${course.project}</p>
    </section>`);
}

function renderCourse(moveFocus = false) {
  const lesson = lessons[selected];
  const chapters = [...lessons.map(item => item.title), 'Final project'];
  const outline = chapters.map((title, i) => {
    const available = i === 0 || passed.includes(i - 1);
    const current = selected === i ? 'aria-current="step"' : '';
    const status = passed.includes(i) ? 'Complete' : available ? 'Available' : 'Locked';
    return `<li><button class="btn course-step" type="button" data-step="${i}" ${available ? '' : 'disabled'} ${current}><span>${title}</span><small>${status}</small></button></li>`;
  }).join('');

  const content = lesson ? `
    <p class="eyebrow">Lesson ${selected + 1} of ${lessons.length}</p>
    <h2 id="lesson-heading" tabindex="-1">${lesson.title}</h2>
    <p class="lesson-objective"><strong>What you will learn</strong> &middot; ${lesson.objective}</p>
    <div class="guide-content">${guide.modules[selected]}</div>
    <form id="course-check">
      <fieldset><legend>Check your understanding</legend><p>${lesson.question}</p>
      ${lesson.choices.map((choice, i) => `<label class="course-choice"><input type="radio" name="answer" value="${i}" required> ${choice}</label>`).join('')}
      </fieldset>
      <div class="actions course-actions">
        <button type="submit" class="btn">Check answer</button>
        <button type="button" class="btn primary" id="next-lesson" ${passed.includes(selected) ? '' : 'disabled'}>${selected === lessons.length - 1 ? 'View final project' : 'Next lesson'}</button>
      </div>
      <p id="course-feedback" role="status"></p>
    </form>` : `
    <p class="eyebrow">All understanding checks complete</p>
    <h2 id="lesson-heading" tabindex="-1">Final project</h2>
    <p><strong>${course.projectTitle}</strong></p>
    <div class="guide-content">${guide.project}</div>
    <div class="actions">${button('course.html?id=' + course.id + '&amp;certificate=1', 'View certificate', true)}
      ${button('progression.html', 'View course progression')}</div>`;

  main.innerHTML = pageShell(`${catalogLink}
    <div class="course-title">${intro('Self-paced course · ' + course.level, course.title, course.description)}</div>
    <div class="course-layout">
      <nav class="panel course-outline" aria-label="Course outline">
        <h2>Course outline</h2>
        ${progressBar('Understanding checks completed', passed.length, lessons.length)}
        <p id="course-progress" class="muted">${passed.length} of ${lessons.length} checks complete</p>
        <ol>${outline}</ol>
      </nav>
      <article class="panel course-lesson">${content}</article>
    </div>
    <section class="panel guide-resources" aria-label="Course materials">
      <details class="guide-panel"><summary>Course overview and schedule</summary><div class="guide-content">${guide.overview}</div></details>
      <details class="guide-panel"><summary>Handouts, templates, glossary, and sources</summary><div class="guide-content">${guide.resources}</div></details>
      <details class="guide-panel"><summary>About the teaching guide</summary><div class="guide-content">${courseGuide.intro}</div></details>
    </section>`);

  main.querySelector('.course-outline').onclick = event => {
    const control = event.target.closest('[data-step]:enabled');
    if (!control) return;
    selected = Number(control.dataset.step);
    renderCourse(true);
  };
  if (moveFocus) main.querySelector('#lesson-heading').focus();
  if (!lesson) return;

  const form = main.querySelector('#course-check');
  const feedback = main.querySelector('#course-feedback');
  const next = main.querySelector('#next-lesson');
  form.onsubmit = event => {
    event.preventDefault();
    const answer = new FormData(form).get('answer');
    if (answer === null) return;
    window.dgitAccount?.answered?.('course-' + (courseIndex + 1) + '-' + (selected + 1), Number(answer));
    if (Number(answer) !== lesson.answer) {
      feedback.textContent = 'Try again. ' + lesson.feedback;
      return;
    }
    if (!passed.includes(selected)) {
      passed = recordCourseCheck(course, selected).checks;
      main.querySelector('progress').value = passed.length;
      main.querySelector('#course-progress').textContent = passed.length + ' of ' + lessons.length + ' checks complete';
      main.querySelectorAll('[data-step]').forEach(control => {
        const step = Number(control.dataset.step);
        const available = step === 0 || passed.includes(step - 1);
        control.disabled = !available;
        control.querySelector('small').textContent = passed.includes(step) ? 'Complete' : available ? 'Available' : 'Locked';
      });
    }
    feedback.textContent = 'Correct. ' + lesson.feedback;
    next.disabled = false;
  };
  next.onclick = () => { selected++; renderCourse(true); };
}

if (query.get('certificate') === '1') {
  renderCourseCertificate();
  const artwork = main.querySelector('.certificate-display');
  if (artwork) {
    const headingFont = waitForCertificateFont('800 48px "DGIT Pixel"', 'certificate-heading-fallback');
    const bodyFont = waitForCertificateFont('400 16px "Bricolage Grotesque"', 'certificate-body-fallback');
    const ready = Promise.all([waitForCertificateArtwork(artwork), headingFont, bodyFont]).then(async () => {
      // Reveal the final layout behind the still-opaque loading screen, then allow a paint.
      document.documentElement.classList.add('certificate-layout-ready');
      artwork.getBoundingClientRect();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    headingFont.then(() => {
      if (window.playSiteIntro) {
        window.playSiteIntro(main.querySelector('.course-certificate'), wordmarkLetters, {ready});
      } else {
        ready.then(() => document.documentElement.classList.remove('has-certificate-intro', 'certificate-layout-ready'));
      }
    });
  } else {
    document.documentElement.classList.remove('has-certificate-intro');
    document.querySelector('.site-intro')?.remove();
  }
} else if (course.format === 'self-paced') {
  passed = getCourseProgress(course).checks;
  selected = lessons.findIndex((_, i) => !passed.includes(i));
  if (selected < 0) selected = lessons.length;
  renderCourse();
} else {
  renderCoursePreview();
}
