const roles = {
  marketing: {name:'Marketing', icon:'✳', color:'#e4b6f0', work:'Write campaign briefs and turn customer insights into copy.', example:'Draft a launch email for returning customers. Use a warm tone, stay under 120 words, and flag any claim that needs evidence.', modules:['Campaign briefs','Customer insights','Copy review']},
  finance: {name:'Finance', icon:'↗', color:'#b8e3c9', work:'Explain variances, summarize reports, and check the numbers behind AI output.', example:'Summarize the three largest budget variances in this sample table. Show the source figures and list questions for the budget owner.', modules:['Variance analysis','Reporting summaries','Source checks']},
  project: {name:'Project Management', icon:'▦', color:'#ffd799', work:'Turn messy notes into action plans, status updates, and risk registers.', example:'Turn these meeting notes into an action log with owners, dates, and open decisions. Mark any missing owner as unassigned.', modules:['Action logs','Status updates','Risk registers']},
};
const initial = {role:'marketing', level:'New to AI', goal:5, xp:0, hearts:5, streak:0, completed:{}, vault:[]};
let state = {...initial};
try { state = {...initial,...JSON.parse(localStorage.getItem('dgit-playbook'))}; } catch {}
function save() { try { localStorage.setItem('dgit-playbook',JSON.stringify(state)); } catch {} }
const page = document.body.dataset.page;
const query = new URLSearchParams(location.search);
const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const getRole = key => Object.hasOwn(roles,key) ? key : 'marketing';
const roleKey = getRole(query.get('role') || state.role);
const role = roles[roleKey];
const button = (url,text,primary=false) => `<a class="btn ${primary?'primary':''}" href="${url}">${text}</a>`;
const brand = '<a class="brand" href="index.html"><img class="brand-logo" src="dgit-logo-transparent.png" alt="" width="32" height="26">DGIT</a>';
document.body.classList.toggle('dark',state.dark === true);
document.querySelector('header').innerHTML = `<div class="wrap nav">${brand}<nav class="navlinks" aria-label="Main">${Object.entries({tracks:'Tracks',learn:'Learn',practice:'Practice',profile:'Profile'}).map(([id,label])=>`<a href="${id}.html" ${page===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav><div class="actions"><button class="btn" id="theme" type="button" aria-label="Toggle dark mode" aria-pressed="${state.dark === true}">◐</button>${button(state.started?'learn.html':'start.html',state.started?'My playbook':'Get started ↗',true)}</div></div>`;
document.querySelector('#theme').onclick = event => {
  state.dark = document.body.classList.toggle('dark');
  event.currentTarget.setAttribute('aria-pressed',state.dark);
  save();
};
document.querySelector('footer').innerHTML = `<div class="wrap foot">${brand}<p>Practical AI skills for the work you do.</p><a href="tracks.html">Explore tracks ↗</a></div>`;
const roleCards = () => Object.entries(roles).map(([id,item])=>`<a class="card" href="start.html?role=${id}" style="--accent:${item.color}"><span class="symbol" aria-hidden="true">${item.icon}</span><h3>${item.name}</h3><p>${item.work}</p><span class="link">Choose track ↗</span></a>`).join('');
const curriculum = [
  ['AI Fundamentals & Responsible Use','Understand where AI helps, where it fails, and what data you can safely share.','Create an AI Reality Check guide.'],
  ['Prompt Engineering & Communicating with AI','Improve your prompts through testing and iteration.','Build a toolkit of 15 tested prompts.'],
  ['AI for Everyday Productivity','Apply AI to everyday workflows and measure the results.','Build a system around five tasks you measure.'],
  ['AI Research & Document Intelligence','Analyze documents, trace claims to their sources, and keep a record of your checks.','Create a research report with a verification log.']
];
const intro = (tag,title,description) => `<p class="eyebrow">${tag}</p><h1>${title}</h1><p class="lede">${description}</p>`;
const pageShell = (contents,narrow=false) => `<div class="wrap page ${narrow?'narrow':''}">${contents}</div>`;
const comparison = () => `<div class="panel"><h2>See what a clearer prompt changes</h2><div class="compare"><div><strong>Before</strong><p>Help me with this.</p></div><div><strong>After</strong><p id="example"></p></div></div><label for="split">Compare the prompts</label><input id="split" type="range" min="25" max="75" value="50"></div>`;
function bindComparison(key) {
  const range = document.querySelector('#split');
  document.querySelector('#example').textContent = roles[key].example;
  range.oninput = () => document.querySelector('.compare').style.setProperty('--split',range.value+'%');
}
function applyParticleForces(dots) {
  for (const dot of dots) {
    dot.neighborX = dot.neighborY = 0;
    dot.density = 0;
  }
  for (let i = 0; i < dots.length - 1; i++) {
    const a = dots[i];
    for (let j = i + 1; j < dots.length; j++) {
      const b = dots[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const squared = dx * dx + dy * dy;
      if (squared >= 24 * 24) continue;
      const distance = Math.sqrt(squared);
      const closeness = Math.max(0, 1 - distance / 12);
      a.density += closeness;
      b.density += closeness;
      const spacing = a.radius + b.radius + 3;
      const strength = distance < spacing
        ? -85 * (spacing - distance)
        : 18 * (distance - spacing) * (24 - distance) / 24;
      const direction = distance > .001 ? Math.atan2(dy, dx) : a.phase;
      const fx = Math.cos(direction) * strength;
      const fy = Math.sin(direction) * strength;
      a.neighborX += fx;
      a.neighborY += fy;
      b.neighborX -= fx;
      b.neighborY -= fy;
    }
  }
}

function animateTrackSymbols(links) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const width = 400;
  const height = 320;
  const idlePoses = [
    [
      [[0,0],[0,0],[0,0]], [[-26,0],[0,0],[26,0]],
      [[-15,0],[0,0],[15,0]], [[-22,-6],[0,4],[22,9]]
    ],
    [
      [[0,0],[0,0],[0,0],[0,0]], [[-13,-13],[13,-13],[-13,13],[13,13]],
      [[0,-20],[20,0],[-20,0],[0,20]], [[-10,-8],[10,-8],[-10,8],[10,8]]
    ],
    [
      [[0,0],[0,0],[0,0]], [[-25,9],[0,-12],[23,6]],
      [[-19,-10],[0,6],[19,12]], [[-8,10],[0,0],[8,-10]]
    ]
  ];
  const shapes = Array.from(links, (link, index) => {
    const canvas = link.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    ctx.scale(pixelRatio, pixelRatio);
    const poses = idlePoses[index % idlePoses.length];
    let seed = 2317 + index * 199;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    return {
      link, canvas, ctx, index, poses, hover: false, focus: false, pointer: null,
      orbitMix: 0, burstTime: 0, centerX: 0, centerY: 0,
      dots: Array.from({length: 120}, (_, i) => {
        const angle = random() * 2 * Math.PI;
        const reach = Math.sqrt(random());
        return {
          lobe: i % poses[0].length,
          homeX: Math.cos(angle) * reach * 11,
          homeY: Math.sin(angle) * reach * 11,
          cloudX: Math.cos(angle) * reach * 126,
          cloudY: Math.sin(angle) * reach * 104,
          radius: .65 + random() ** 2 * 2.5,
          phase: random() * 2 * Math.PI,
          ring: 27 + random() * 17,
          size: 0,
          spring: 13 + random() * 28,
          x: 0, y: 0, vx: 0, vy: 0
        };
      })
    };
  }).filter(Boolean);
  if (!shapes.length) return;

  for (const shape of shapes) {
    const {link} = shape;
    link.addEventListener('pointerenter', event => { shape.hover = event.pointerType !== 'touch'; });
    link.addEventListener('pointerleave', () => { shape.hover = false; });
    link.addEventListener('focus', () => { shape.focus = link.matches(':focus-visible'); });
    link.addEventListener('blur', () => { shape.focus = false; });
  }

  const stage = shapes[0].link.closest('.home-stage');
  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || motion.matches) return;
    for (const shape of shapes) {
      const rect = shape.canvas.getBoundingClientRect();
      shape.pointer = {
        x: (event.clientX - rect.left) * width / rect.width - width / 2,
        y: (event.clientY - rect.top) * height / rect.height - height / 2
      };
    }
  }, {passive: true});
  const clearPointer = () => shapes.forEach(shape => { shape.pointer = null; });
  stage.addEventListener('pointerleave', clearPointer);
  stage.addEventListener('pointercancel', clearPointer);

  let frame;
  let last;
  let time = 0;
  function paint(timestamp) {
    const reduced = motion.matches;
    const elapsed = last === undefined ? 0 : Math.max(0, Math.min((timestamp - last) / 1000, .04));
    const steps = Math.max(1, Math.ceil(elapsed * 120));
    const dt = elapsed / steps;
    last = Math.max(last ?? timestamp, timestamp);
    if (!reduced) time += elapsed;
    const color = getComputedStyle(shapes[0].link).color;

    for (const shape of shapes) {
      const {ctx, index, poses, dots, hover, focus, pointer} = shape;
      const open = !reduced && (hover || focus);
      const formingRing = open && hover && pointer !== null;
      shape.burstTime = formingRing ? Math.min(.56, shape.burstTime + elapsed) : 0;
      const gather = formingRing && shape.burstTime >= .56;
      shape.orbitMix += (Number(gather) - shape.orbitMix) * (1 - Math.exp(-elapsed * 3.3));
      const follow = 1 - Math.exp(-elapsed * 11);
      shape.centerX += ((pointer?.x ?? 0) - shape.centerX) * follow;
      shape.centerY += ((pointer?.y ?? 0) - shape.centerY) * follow;
      const rotation = time * (index === 1 ? -.9 : .75) + index * 1.1;
      const beat = reduced ? 0 : time * (1.65 + index * .13) + index * .47;
      const poseIndex = Math.floor(beat) % poses.length;
      const poseMix = (1 - Math.cos((beat % 1) * Math.PI)) / 2;
      const pose = poses[poseIndex].map(([x,y], i) => {
        const [nextX,nextY] = poses[(poseIndex + 1) % poses.length][i];
        return [x + (nextX - x) * poseMix,y + (nextY - y) * poseMix];
      });
      const interacting = !reduced && (open || dots.some(dot => Math.hypot(dot.x, dot.y) > 32));
      if (interacting) applyParticleForces(dots);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.beginPath();

      for (const [dotIndex, dot] of dots.entries()) {
        const lobeAngle = rotation + dot.lobe * (index === 1 ? Math.PI : 2 * Math.PI / 3);
        const [lobeX,lobeY] = pose[dot.lobe];
        let x = lobeX + dot.homeX;
        let y = lobeY + dot.homeY;
        if (open) {
          const orbit = time * .85 + dot.phase;
          const cloudAngle = lobeAngle + .45 * Math.sin(time * 1.5 + dot.phase);
          x = Math.cos(cloudAngle) * 45 + dot.cloudX + 17 * Math.cos(orbit);
          y = Math.sin(cloudAngle) * 32 + dot.cloudY + 14 * Math.sin(orbit);
          const cluster = dotIndex % 9;
          const ringAngle = time * 1.45 + cluster * 2 * Math.PI / 9
            + .13 * Math.sin(dot.phase + time * 2);
          const ringRadius = dot.ring + 3 * Math.sin(time * 2.6 + dot.phase);
          const mix = shape.orbitMix * (dotIndex % 7 === 0 ? .8 : 1);
          x += (shape.centerX + Math.cos(ringAngle) * ringRadius - x) * mix;
          y += (shape.centerY + Math.sin(ringAngle) * ringRadius - y) * mix;
        }

        if (reduced || !elapsed) {
          dot.x = x;
          dot.y = y;
          dot.vx = dot.vy = 0;
        } else {
          const spring = open ? dot.spring : dot.spring * 2.8;
          const friction = Math.exp(-Math.sqrt(spring) * (open ? 1.52 : 1.8) * dt);
          const neighborWeight = interacting
            ? Math.min(1, Math.max(0, Math.hypot(dot.x - lobeX, dot.y - lobeY) - 12) / 20)
            : 0;
          const neighborX = neighborWeight ? dot.neighborX * neighborWeight : 0;
          const neighborY = neighborWeight ? dot.neighborY * neighborWeight : 0;
          for (let step = 0; step < steps; step++) {
            let ax = (x - dot.x) * spring + neighborX;
            let ay = (y - dot.y) * spring + neighborY;
            if (pointer && (open || Math.hypot(dot.x - lobeX, dot.y - lobeY) > 18)) {
              const dx = dot.x - pointer.x;
              const dy = dot.y - pointer.y;
              const distance = Math.hypot(dx, dy);
              const strength = 2200 * (1 - shape.orbitMix * .72) * Math.max(0, 1 - distance / 62) ** 2;
              const direction = distance > .1 ? Math.atan2(dy, dx) : dot.phase;
              ax += Math.cos(direction) * strength;
              ay += Math.sin(direction) * strength;
            }
            dot.vx = (dot.vx + ax * dt) * friction;
            dot.vy = (dot.vy + ay * dt) * friction;
            dot.x += dot.vx * dt;
            dot.y += dot.vy * dt;
          }
        }

        const distance = Math.hypot(dot.x - lobeX, dot.y - lobeY);
        const growth = interacting ? Math.min(3.2, Math.sqrt(dot.density) * 1.15) * shape.orbitMix : 0;
        dot.size = reduced ? 0 : dot.size + (growth - dot.size) * (1 - Math.exp(-elapsed * 8));
        const radius = dot.radius + 2.1 * Math.exp(-distance / 18) + dot.size;
        ctx.moveTo(width / 2 + dot.x + radius, height / 2 + dot.y);
        ctx.arc(width / 2 + dot.x, height / 2 + dot.y, radius, 0, 2 * Math.PI);
      }
      ctx.fill();
    }

    if (!reduced) frame = requestAnimationFrame(paint);
  }

  const restart = () => {
    cancelAnimationFrame(frame);
    last = undefined;
    paint(performance.now());
  };
  motion.addEventListener('change', restart);
  restart();
}

if (page === 'index') {
  const docks = [
    ['index','Home','M3 10 12 3l9 7v10h-6v-6H9v6H3z'],
    ['tracks','Tracks','M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z'],
    ['learn','Learn','M12 6C9 3 6 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2zm0 0v15'],
    ['practice','Practice','M8 6 3 12l5 6m8-12 5 6-5 6m-2-14-4 16'],
    ['start','Get started','M5 19 19 5M8 5h11v11']
  ];
  const header = document.querySelector('header');
  const theme = header.querySelector('#theme');
  const dock = document.createElement('nav');
  dock.className = 'home-dock';
  dock.setAttribute('aria-label','Main');
  dock.innerHTML = docks.map(([path,label,icon])=>`<a href="${path}.html" ${path==='index'?'aria-current="page"':''}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icon}"/></svg>${label}</a>`).join('');
  const top = document.createElement('div');
  top.className = 'wrap home-header';
  top.innerHTML = '<span></span>';
  top.append(theme);
  header.replaceChildren(top,dock);
  const trackEntries = Object.entries(roles);
  const trackSymbol = '<span class="track-art" aria-hidden="true"><canvas width="400" height="320"></canvas></span>';
  main.innerHTML = `<section class="home-stage"><div class="stage-heading reveal"><img class="stage-logo" src="dgit-logo-transparent.png" alt="" width="1517" height="1037"><h1>DGIT</h1></div><section class="stage-courses wrap" aria-labelledby="stage-courses-heading"><h2 id="stage-courses-heading" class="eyebrow">Courses</h2><div class="stage-course-grid">${curriculum.map(([title],index)=>`<a class="stage-track" href="course.html?id=${index+1}" data-course="${index}" data-symbol>${trackSymbol}<span class="track-name">${title}<span aria-hidden="true"> &#8599;</span></span></a>`).join('')}</div></section><div class="stage-caption" id="stage-caption"></div><a class="stage-scroll" href="#how">How it works <span aria-hidden="true">&#8595;</span></a></section><div class="wrap"><section class="section studio-intro" id="how" data-reveal><p class="eyebrow">How DGIT works</p><h2>Practice on real work. Write better prompts, verify the answers, and protect sensitive information.</h2>${button('practice.html','Try the practice lab &#8599;')}</section><section class="section" data-reveal><div class="sectionline"><div><p class="eyebrow">Learning tracks</p><h2>Find your starting point.</h2></div>${button('tracks.html','All tracks &#8599;')}</div><div class="track-list">${trackEntries.map(([key,item])=>`<a class="track-row" href="start.html?role=${key}" style="--accent:${item.color}"><span aria-hidden="true">${item.icon}</span><h3>${item.name}</h3><p>${item.work}</p><span aria-hidden="true">&#8599;</span></a>`).join('')}</div></section></div>`;
  const caption = document.querySelector('#stage-caption');
  const defaultCaption = caption.textContent;
  let captionMotion;
  function updateCaption(text) {
    if (text === caption.textContent) return;
    caption.textContent = text;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    captionMotion?.cancel();
    captionMotion = caption.animate([{opacity:.35, transform:'translateY(5px)'},{opacity:1, transform:'translateY(0)'}], {duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  main.querySelectorAll('[data-symbol]').forEach(link=>{
    const description = curriculum[link.dataset.course][1];
    const show = () => updateCaption(description);
    const reset = () => updateCaption(defaultCaption);
    link.addEventListener('pointerenter',show);
    link.addEventListener('focus',show);
    link.addEventListener('pointerleave',()=>{if (document.activeElement!==link) reset();});
    link.addEventListener('blur',()=>{if (!link.matches(':hover')) reset();});
  });
  animateTrackSymbols(main.querySelectorAll('[data-symbol]'));
}
if (page === 'tracks') {
  main.innerHTML = pageShell(`${intro('Learning tracks','AI for your field','Pick a track to practice the tasks you already work on.')}<div class="grid">${roleCards()}<article class="card"><span class="eyebrow">Coming soon</span><h3>Sales</h3><p>Prepare outreach and follow up on sales calls.</p></article><article class="card"><span class="eyebrow">Coming soon</span><h3>HR</h3><p>Draft onboarding materials and internal communications.</p></article></div><section class="section curriculum"><h2>Course curriculum</h2><p class="lede">Explore the four instructor-led courses behind DGIT. Start with fundamentals and prompting before taking productivity or research.</p><div class="grid curriculum-grid">${curriculum.map(([title,description,project],index)=>`<article class="card" id="course-${index+1}"><h3>${title}</h3><p>${description}</p><p><strong>Final project</strong> &middot; ${project}</p>${button('course.html?id='+(index+1),'Open course',true)}</article>`).join('')}</div></section>`);
}
if (page === 'start') {
  main.innerHTML = pageShell(`${intro('Get started','Build your AI playbook','Choose your role, tell us how often you use AI, and set a daily target.')}<form id="setup" class="panel"><label for="role">Your track</label><select id="role" name="role">${Object.entries(roles).map(([id,item])=>`<option value="${id}" ${id===roleKey?'selected':''}>${item.name}</option>`).join('')}</select><label for="level">AI comfort level</label><select id="level" name="level">${['New to AI','Use it sometimes','Use it regularly'].map(level=>`<option ${level===state.level?'selected':''}>${level}</option>`).join('')}</select><fieldset><legend>Daily goal</legend>${[5,10].map(minutes=>`<label><input type="radio" name="goal" value="${minutes}" ${minutes===state.goal?'checked':''}> ${minutes} minutes</label>`).join('')}</fieldset><button class="btn primary">Build my playbook ↗</button></form>${comparison()}`,true);
  bindComparison(roleKey);
  document.querySelector('#role').onchange = event => bindComparison(event.target.value);
  document.querySelector('#setup').onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    Object.assign(state,{role:getRole(form.get('role')), level:form.get('level'),goal:Number(form.get('goal')),started:true});
    save();
    event.currentTarget.classList.add('building');
    const chapters = roles[state.role].modules;
    event.currentTarget.innerHTML = `<h2 role="status">Building your AI playbook</h2><ul class="assembly" aria-hidden="true">${chapterOrder().map((index,position)=>`<li style="--step:${position}">${chapters[index]}</li>`).join('')}</ul><div class="progress" aria-hidden="true"><span></span></div>`;
    setTimeout(()=>location.href='learn.html',matchMedia('(prefers-reduced-motion: reduce)').matches?0:1450);
  };
}
function stats() {
  return `<div class="stats"><span class="chip">⚡ ${state.xp} XP</span><span class="chip">♥ ${state.hearts} hearts</span><span class="chip">${state.streak}-day streak</span><span class="chip">${state.goal} min / day</span></div>`;
}
function openDialog(content) {
  dialog.innerHTML = '<form method="dialog"><button class="btn close" aria-label="Close">×</button></form>'+content;
  dialog.showModal();
}
function dayKey(date) {
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
}
function completeLesson(key,lesson) {
  const completed = state.completed[key] ??= [];
  if (completed.includes(lesson)) return;
  const now = new Date();
  const today = dayKey(now);
  now.setDate(now.getDate()-1);
  if (state.lastDay!==today) state.streak = state.lastDay===dayKey(now)?state.streak+1:1;
  state.lastDay=today;
  state.xp+=20;
  completed.push(lesson);
  save();
}
const checks = [
  {question:'Which prompt gives AI enough direction to produce a usable draft?', options:['Help me with this.','Name the audience, task, and output format.','Make something impressive.'],correct:1},
  {question:'What should you do when a source detail is missing?',options:['Ask AI to mark the gap for review.','Let AI fill it in silently.','Assume the first answer is accurate.'],correct:0},
  {question:'Before you use an AI draft at work, what should you check?',options:['Only the formatting.','Whether it sounds confident.','Whether its claims match your source material.'],correct:2}
];
function chapterOrder() {
  return state.level==='Use it regularly'?[2,0,1]:state.level==='Use it sometimes'?[1,0,2]:[0,1,2];
}
function renderLearn() {
  const modules = role.modules;
  const order = chapterOrder();
  const done = state.completed[roleKey] || [];
  const next = order.find(index=>!done.includes(index));
  main.innerHTML = pageShell(`${intro('Your playbook',role.name,'Work through your chapters and put each new skill into practice.')}${stats()}<section class="panel"><div class="sectionline"><h2>Chapter selection</h2>${button('start.html?role='+roleKey,'Change track')}</div><progress value="${done.length}" max="${modules.length}" aria-label="Track progress"></progress><p class="muted">${done.length} of ${modules.length} chapters complete · ${state.level}</p><ol class="map">${order.map((index,position)=>`<li class="${index===next?'current':''}"><span class="node" aria-hidden="true">${done.includes(index)?'✓':position+1}</span><strong>${modules[index]}</strong><button type="button" class="btn ${index===next?'primary':''}" data-lesson="${index}" ${index===next||done.includes(index)?'':'disabled'}>${done.includes(index)?'Review':index===next?'Start lesson':'Locked'}</button></li>`).join('')}</ol></section>`,true);
  main.querySelectorAll('[data-lesson]:enabled').forEach(control=>control.onclick=()=>showLesson(Number(control.dataset.lesson)));
}
function showLesson(index) {
  const review = (state.completed[roleKey] || []).includes(index);
  const detail = index===2?'Ask AI to flag unsupported claims and compare any numbers with the source.':index===1?'Tell AI to mark missing details as unknown. Review gaps before sending the result.':'Give the model a specific task, enough context, and an output format.';
  openDialog(`<p class="eyebrow">${role.name} · Lesson</p><h3>${role.modules[index]}</h3><p>${detail}</p><p class="muted">${role.example}</p><button id="check" class="btn primary">Check my understanding</button>`);
  dialog.querySelector('#check').onclick=()=>{
    const item=checks[index];
    dialog.querySelector('#check').outerHTML=`<div class="progress" aria-label="Step 2 of 2"><span style="width:100%"></span></div><p><strong>${item.question}</strong></p><div class="lesson-options">${item.options.map((option,i)=>`<button class="btn" data-option="${i}">${option}</button>`).join('')}</div><p class="feedback" role="status"></p><button class="btn primary" id="finish" disabled>${review?'Close review':'Finish lesson'}</button>`;
    dialog.querySelectorAll('[data-option]').forEach(control=>control.onclick=()=>{
      window.dgitAccount?.answered?.(roleKey+'-'+(index+1),Number(control.dataset.option));
      const feedback=dialog.querySelector('.feedback');
      if (Number(control.dataset.option)===item.correct) {
        feedback.textContent='Correct. You’re ready to finish.';
        dialog.querySelector('#finish').disabled=false;
        dialog.querySelectorAll('[data-option]').forEach(option=>option.disabled=true);
        dialog.querySelector('#finish').focus();
        return;
      }
      if (!review && state.hearts>0) {
        state.hearts--;
        save();
        renderLearn();
      }
      feedback.textContent='Try again. '+detail;
      control.classList.add('wrong');
      control.disabled=true;
    });
    dialog.querySelector('#finish').onclick=()=>{
      dialog.close();
      if (review) return;
      completeLesson(roleKey,index);
      renderLearn();
      window.dgitAccount?.lessonCompleted?.();
      if (Object.values(state.completed).flat().length===1 && !window.dgitAccount?.offerSave()) openDialog('<p class="eyebrow">First lesson complete</p><h3>You earned 20 XP!</h3><p>Your XP and streak are saved in this browser. You can continue with the next chapter whenever you’re ready.</p><form method="dialog"><button class="btn primary">Keep learning</button></form>');
    };
  };
}
if (page==='learn') renderLearn();
if (page==='practice') {
  main.innerHTML=pageShell(`${intro('Practice lab','Make a prompt you can reuse','Draft a prompt, check it against the lesson, and save it to your vault.')}<section class="panel"><label for="prompt">Your prompt</label><textarea id="prompt" maxlength="4000" placeholder="Give AI a task, add context, and describe the output you want."></textarea><div class="actions"><button class="btn" id="example-fill">Use a ${role.name} example</button><button class="btn primary" id="save-prompt">Save to vault</button></div><p class="feedback" id="vault-status" role="status"></p></section><section class="panel"><h2>Prompt vault</h2><div id="vault"></div></section>`,true);
  const prompt=document.querySelector('#prompt');
  const vault=document.querySelector('#vault');
  const status=document.querySelector('#vault-status');
  function showVault() {
    vault.replaceChildren();
    if (!state.vault.length) vault.textContent='Your saved prompts will appear here.';
    state.vault.forEach((value,index)=>{
      const card=document.createElement('article');
      card.className='card';
      const copy=document.createElement('p');
      copy.textContent=value;
      const load=document.createElement('button');
      load.className='btn';
      load.textContent='Edit a copy';
      load.onclick=()=>{prompt.value=state.vault[index];prompt.focus();};
      card.append(copy,load);
      vault.append(card);
    });
  }
  document.querySelector('#example-fill').onclick=()=>{prompt.value=role.example;prompt.focus();};
  document.querySelector('#save-prompt').onclick=()=>{
    const value=prompt.value.trim();
    if (!value) {status.textContent='Write a prompt before saving.';prompt.focus();return;}
    if (state.vault.includes(value)) {status.textContent='This prompt is already in your vault.';return;}
    state.vault.unshift(value);
    save();
    showVault();
    status.textContent='Prompt saved to your vault.';
  };
  showVault();
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
    if (!entry.isIntersecting) return;
    entry.target.classList.replace('pending','reveal');
    observer.unobserve(entry.target);
  }));
  document.querySelectorAll('[data-reveal]').forEach(section=>{
    section.classList.add('pending');
    observer.observe(section);
  });
}
