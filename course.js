const courseNumber = Number(query.get('id'));
const courseIndex = Number.isInteger(courseNumber) && curriculum[courseNumber - 1] ? courseNumber - 1 : 0;
const [courseTitle, courseDescription, projectTitle] = curriculum[courseIndex];
const lessons = courseLessons[courseIndex];
const guide = courseGuide.courses[courseIndex];
state.courseModuleProgress ??= {};
const passed = state.courseModuleProgress[courseIndex] ??= [];
let selected = lessons.findIndex((_, i) => !passed.includes(i));
if (selected < 0) selected = lessons.length;
document.title = courseTitle + ' | DGIT';

function renderCourse(moveFocus = false) {
  const lesson = lessons[selected];
  const chapters = [...lessons.map(item => item.title), 'Final project'];
  const outline = chapters.map((title, i) => {
    const available = i === 0 || passed.includes(i - 1);
    const current = selected === i ? 'aria-current="step"' : '';
    const status = passed.includes(i) ? 'Complete' : available ? 'Available' : 'Locked';
    return `<li><button class="course-step" data-step="${i}" ${available ? '' : 'disabled'} ${current}><span>${title}</span><small>${status}</small></button></li>`;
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
    <p><strong>${projectTitle}</strong></p>
    <div class="guide-content">${guide.project}</div>
    ${button('tracks.html#course-'+(courseIndex + 1), 'Back to the curriculum')}`;

  main.innerHTML = pageShell(`${button('tracks.html#course-'+(courseIndex + 1), 'Back to the curriculum')}
    <div class="course-title">${intro('Self-paced course', courseTitle, courseDescription)}</div>
    <div class="course-layout">
      <nav class="panel course-outline" aria-label="Course outline">
        <h2>Course outline</h2>
        <progress value="${passed.length}" max="${lessons.length}" aria-label="Understanding checks completed"></progress>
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

  main.querySelectorAll('[data-step]:enabled').forEach(control => {
    control.onclick = () => { selected = Number(control.dataset.step); renderCourse(true); };
  });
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
      passed.push(selected);
      save();
      main.querySelector('progress').value = passed.length;
      main.querySelector('#course-progress').textContent = passed.length + ' of ' + lessons.length + ' checks complete';
      main.querySelector('[data-step="' + selected + '"] small').textContent = 'Complete';
      const nextStep = main.querySelector('[data-step="' + (selected + 1) + '"]');
      nextStep.disabled = false;
      nextStep.querySelector('small').textContent = 'Available';
    }
    feedback.textContent = 'Correct. ' + lesson.feedback;
    next.disabled = false;
  };
  next.onclick = () => { selected++; renderCourse(true); };
}

renderCourse();
