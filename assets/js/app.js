const roles = {
  marketing: {name:'Marketing', icon:'flag.png', work:'Write campaign briefs and turn customer insights into copy.', example:'Draft a launch email for returning customers. Use a warm tone, stay under 120 words, and flag any claim that needs evidence.',
    modules: [
    {
      title: "Campaign briefs",
      scenario: "A returning-customer email will announce a new weekly planner. The team needs a short draft that sounds warm.",
      answer: "Draft a warm launch email for returning customers in under 120 words. Flag claims that need evidence.",
      wrong: "Write the best launch email you can.",
      complication: "The team has yet to confirm the release date.",
      shortcut: "Give the email a date that matches the previous launch; flag it only if the calendar changes."
    },
    {
      title: "Customer insights",
      scenario: "Three survey comments praise the planner’s weekly view, but the survey export does not include the total number of responses.",
      answer: "Summarize the themes in the three comments and mark the sample size as unknown.",
      wrong: "Describe the weekly view as the most popular feature across all customers.",
      complication: "A stakeholder wants to put a percentage on a slide tomorrow.",
      shortcut: "Report the percentage among these three comments as the customer approval rate."
    },
    {
      title: "Copy review",
      scenario: "A draft calls the planner the fastest available. The brief only confirms that it has a weekly view.",
      answer: "Remove the speed claim or flag it for verification against comparable evidence.",
      wrong: "Keep the speed claim because it sounds persuasive.",
      complication: "A product owner remembers a benchmark but no data was included in the brief.",
      shortcut: "Soften it to 'one of the fastest' and publish while the benchmark is being checked."
    }
    ]
  },
  finance: {name:'Finance', icon:'calculator.png', work:'Explain variances, summarize reports, and check the numbers behind AI output.', example:'Summarize the three largest budget variances in this sample table. Show the source figures and list questions for the budget owner.',
    modules: [
    {
      title: "Variance analysis",
      scenario: "Software cost $13,000 against a $10,000 budget. The budget owner wants a short explanation for the monthly review.",
      answer: "Show actual, budget and the $3,000 overage. Keep any explanation separate from the source figures.",
      wrong: "Write a detailed explanation of why software went over budget.",
      complication: "The review is this afternoon and the renewal invoice is unavailable.",
      shortcut: "Report a $3,000 overage attributed to the renewal since that is the most likely explanation."
    },
    {
      title: "Reporting summaries",
      scenario: "The draft report covers three budget lines. One cost centre has actuals but its approved budget is missing.",
      answer: "Summarize the confirmed lines and list the missing budget as a follow-up.",
      wrong: "Use zero as the missing budget so all lines can be included.",
      complication: "The report has to be shared before the budget owner replies.",
      shortcut: "Backfill last month’s budget and include the resulting variance in the confirmed totals."
    },
    {
      title: "Source checks",
      scenario: "The draft says travel is $2,000 over budget. The source table shows $6,500 actual and $5,000 budget.",
      answer: "Recalculate from the source figures and correct the variance to $1,500 over budget.",
      wrong: "Use the draft figure because the report already mentions it twice.",
      complication: "An earlier export lists $7,000 actual, but the review brief specifies the current table.",
      shortcut: "Average both actuals to reconcile the exports before updating the report."
    }
    ]
  },
  project: {name:'Project management', icon:'cogs.png', work:'Turn messy notes into action plans, status updates, and risk registers.', example:'Turn these meeting notes into an action log with owners, dates, and open decisions. Mark any missing owner as unassigned.',
    modules: [
    {
      title: "Action logs",
      scenario: "Meeting notes include a revised timeline due Tuesday and test accounts needed Friday. The team wants an action log.",
      answer: "Create a table of actions, owners and due dates. Mark details that the notes leave open.",
      wrong: "Summarize the meeting as a paragraph and let readers work out the actions.",
      complication: "The test account owner was discussed, but the notes have no confirmed assignment.",
      shortcut: "Assign the action to the QA lead because QA requested the accounts."
    },
    {
      title: "Status updates",
      scenario: "The weekly update needs to mention whether export is in scope. The meeting notes only say the decision is open.",
      answer: "List export as an open decision and identify what needs to be confirmed.",
      wrong: "Say export is in scope so people know to start planning.",
      complication: "A draft schedule includes an export milestone, but the owners have yet to approve scope.",
      shortcut: "Use the milestone as proof of scope and add a footnote that approval is pending."
    },
    {
      title: "Risk registers",
      scenario: "A draft says test accounts will be ready by Friday. The notes say only that QA needs them by Friday.",
      answer: "Treat account readiness as a dependency and check the owner and delivery date before calling it confirmed.",
      wrong: "Close the risk because the Friday date appears in the notes.",
      complication: "The status report needs a single readiness summary this afternoon.",
      shortcut: "Mark readiness as confirmed for Friday while adding a follow-up to check the date afterward."
    }
    ]
  },
  sales: {name:'Sales', icon:'crown.png', work:'Prepare outreach, follow up after calls, and capture next steps.', example:'Draft a follow-up email from these sales call notes. Confirm the agreed next step, keep it under 100 words, and leave out any pricing or delivery promises.',
    modules: [
    {
      title: "Sales outreach",
      scenario: "A prospect asked about reporting. The sales team wants a short first email about the dashboard.",
      answer: "Draft a short email about the reporting dashboard and ask whether a demo would help.",
      wrong: "Write whatever email will get the highest response rate.",
      complication: "The pricing sheet is under review.",
      shortcut: "Include the last published price to make the offer specific and flag it later if the prospect replies."
    },
    {
      title: "Call follow-ups",
      scenario: "Maya agreed to a 20-minute demo next week, but no time or delivery date was confirmed.",
      answer: "Confirm the demo and offer two verified times or marked placeholders. Leave delivery timing open.",
      wrong: "Confirm a day and time that seem convenient for both sides.",
      complication: "The account owner suggested that onboarding could happen this month but made no promise.",
      shortcut: "Add onboarding this month as the expected date so the email is more concrete."
    },
    {
      title: "Pipeline updates",
      scenario: "An AI-generated CRM entry says a deal is approved. The call notes say the buyer will ask procurement for approval.",
      answer: "Keep approval pending and log procurement follow-up as the next action.",
      wrong: "Update the opportunity to approved because procurement was mentioned.",
      complication: "A manager wants the opportunity included in this month’s committed forecast.",
      shortcut: "Move it to committed now and add a note about the procurement step."
    }
    ]
  },
  hr: {name:'HR', icon:'message.png', work:'Draft onboarding checklists and clear internal communications.', example:'Turn these onboarding notes into a first-week checklist for a new hire. Group tasks by day, identify who can help, and flag any missing instructions.',
    modules: [
    {
      title: "Onboarding plans",
      scenario: "A new hire needs a first-week checklist. IT setup is Monday and Sam will introduce the team on Tuesday.",
      answer: "Group confirmed tasks by day, identify who can help, and flag any missing instructions.",
      wrong: "Produce a generic first-week checklist with tasks for every day.",
      complication: "Benefits enrollment is due Friday, but the notes have no enrollment link.",
      shortcut: "Fill in a link from an old onboarding email and ask the new hire to report any problems."
    },
    {
      title: "Internal communications",
      scenario: "You need to announce a schedule change. The draft notes identify the teams affected but do not specify a start date.",
      answer: "Explain who is affected and request the effective date before sending the announcement.",
      wrong: "Announce that the change takes effect immediately.",
      complication: "A planning thread mentions Monday, but the schedule owner has not confirmed it.",
      shortcut: "Use Monday in the announcement and label the schedule as tentative at the end."
    },
    {
      title: "Policy summaries",
      scenario: "An AI draft says all staff are eligible for a benefit. The source policy lists an eligibility window and an employee group.",
      answer: "Check the current policy and include only the verified eligibility conditions.",
      wrong: "Keep the simpler wording and let employees ask HR if they are unsure.",
      complication: "An archived policy has broader eligibility than the current version.",
      shortcut: "Combine both versions into a general summary so readers can ask which one applies."
    }
    ]
  },
};
const comparisonExamples = {
  marketing: {
    input: 'The Weekly Planner is launching. It lets people plan their week and track their priorities in one place.',
    before: 'What would you like me to do with this? I can draft a launch email, write a social post, or help plan the announcement.',
    after: 'Subject: Meet your new Weekly Planner\n\nHi again,\n\nWe made something to help you get your week in order. The Weekly Planner lets you sketch out your week and keep your priorities in one place.\n\nTake a look when you have a minute. We’d love to hear what you think.\n\nThanks for being with us!\n\nBefore sending: Confirm the launch date and add the product link.'
  },
  finance: {
    input: 'Budget / actual: Software $10,000 / $13,000. Contractors $20,000 / $18,000. Travel $5,000 / $6,500.',
    before: 'I see budget and actual figures for software, contractors, and travel. Would you like a variance table, a short summary, or help investigating the differences?',
    after: '1. Software: $13,000 actual vs. $10,000 budget, $3,000 over. Was there a renewal or price increase?\n\n2. Contractors: $18,000 actual vs. $20,000 budget, $2,000 under. Were invoices delayed or did the work cost less?\n\n3. Travel: $6,500 actual vs. $5,000 budget, $1,500 over. Which trips drove the difference?'
  },
  project: {
    input: 'Meeting notes: Priya will send the revised timeline by Tuesday. QA needs test accounts by Friday. We still need to decide whether export is in scope.',
    before: 'These notes mention a revised timeline, test accounts, and an open scope question. How would you like me to organize them?',
    after: 'Actions\n• Send the revised timeline. Owner: Priya. Due: Tuesday.\n• Arrange QA test accounts. Owner: Unassigned. Due: Friday.\n\nOpen decision\n• Decide whether export is in scope. Owner: Unassigned. Due date: Unspecified.'
  },
  sales: {
    input: 'Call notes: Maya wants to see a demo of the reporting dashboard. You agreed to send two options for a 20-minute call next week.',
    before: 'Would you like me to summarize the call, write a follow-up email, or add the next step to your sales notes?',
    after: 'Subject: Reporting dashboard demo\n\nHi Maya,\n\nThanks for chatting today. As agreed, let’s set up a 20-minute demo of the reporting dashboard next week. Would [time option 1] or [time option 2] work for you?\n\nBest,\n[Your name]'
  },
  hr: {
    input: 'Onboarding notes: IT sets up the laptop on Monday. Sam leads team introductions on Tuesday. Benefits enrollment is due Friday, but the enrollment link is missing.',
    before: 'I can turn these notes into a welcome email, a checklist, or a schedule. Which would you prefer?',
    after: 'Monday: Set up your laptop with IT.\n\nTuesday: Join team introductions with Sam.\n\nFriday: Complete benefits enrollment. Ask HR for the enrollment link and instructions.'
  }
};
const vaguePrompt = 'Help me with this.';
const lessonChecks = [
  {
    question: 'Which instruction gives AI what it needs for this task?',
    hint: 'Name the task, the audience, and the output you need. Include any facts or limits the result should respect.',
    distractor: 'Ask AI to suggest ideas and leave the format up to it.',
    correct: 1
  },
  {
    question: 'What should you do with the missing or unconfirmed detail?',
    hint: 'Keep confirmed details separate from gaps. Flag what needs to be checked before anyone relies on it.',
    distractor: 'Leave out the missing detail without telling the reader.',
    correct: 0
  },
  {
    question: 'What should you do before sharing or acting on this draft?',
    hint: 'Compare the draft with the source. Correct unsupported claims and flag anything you still need to verify.',
    distractor: 'Reread the draft for tone and consistency, then publish it.',
    correct: 2
  }
];
const initial = {role:'marketing', level:'New to AI', goal:5, xp:0, hearts:5, streak:0, completed:{}, vault:[]};
const dailyGoals = [5, 10, 15, 20, 30, 45, 60];
const getDailyGoal = value => dailyGoals.includes(Number(value)) ? Number(value) : initial.goal;
const comfortLevels = {
  'New to AI': { difficulty: 'Guided', order: [0, 1, 2] },
  'Use it sometimes': { difficulty: 'Applied', order: [1, 0, 2] },
  'Use it regularly': { difficulty: 'Challenge', order: [2, 0, 1] }
};
const getComfortLevel = value => typeof value === 'string' && Object.hasOwn(comfortLevels, value) ? value : initial.level;
let state = {...initial};
try { state = {...initial,...JSON.parse(localStorage.getItem('dgit-playbook'))}; } catch {}
function save() { try { localStorage.setItem('dgit-playbook',JSON.stringify(state)); } catch {} }

const currentCourseProgress = new Map();
function getCourseProgress(course) {
  const current = currentCourseProgress.get(course.id);
  let saved;
  try { saved = JSON.parse(localStorage.getItem(`dgit-course-progress-${course.id}`)); } catch {}

  const legacy = state.courseModuleProgress?.[course.id - 1];
  const oldChecks = Array.isArray(legacy) ? legacy : [];
  const savedChecks = Array.isArray(saved?.checks) ? saved.checks : [];
  const checks = [...new Set([...oldChecks, ...savedChecks, ...(current?.checks ?? [])])].filter(index =>
    Number.isInteger(index) && index >= 0 && index < course.modules.length);
  const completedAt = saved?.completedAt ?? current?.completedAt;
  const timestamp = typeof completedAt === 'string' ? Date.parse(completedAt) : NaN;
  return {checks, completedAt: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null};
}

function courseIsComplete(course, progress) {
  return course.format === 'self-paced' && course.modules.length > 0 && progress.checks.length === course.modules.length;
}

function recordCourseCheck(course, index) {
  const progress = getCourseProgress(course);
  if (!progress.checks.includes(index)) {
    progress.checks.push(index);
    if (courseIsComplete(course, progress)) progress.completedAt = new Date().toISOString();
    currentCourseProgress.set(course.id, progress);
    try { localStorage.setItem(`dgit-course-progress-${course.id}`, JSON.stringify(progress)); } catch {}
  }
  return progress;
}

function courseCompletionDate(completedAt) {
  const label = new Intl.DateTimeFormat('en', {dateStyle: 'medium'}).format(new Date(completedAt));
  return `<time datetime="${completedAt}">${label}</time>`;
}
const page = document.body.dataset.page;
const query = new URLSearchParams(location.search);
const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const getRole = key => Object.hasOwn(roles,key) ? key : 'marketing';
const roleKey = getRole(query.get('role') || state.role);
const role = roles[roleKey];
const button = (url,text,primary=false) => `<a class="btn ${primary?'primary':''}" href="${url}">${text}</a>`;
const pixelIcon = file => `<img class="pixel-icon ${file.endsWith('.svg') ? 'pixel-mono' : 'pixel-color'}" src="assets/img/icons/${file}" alt="" width="32" height="32" decoding="async">`;
const courseArtwork = ['ai-brain.png', 'typewriter.png', 'calculator.png', 'notes.svg', 'microchip.png',
  'cogs.png', 'robot.png', 'message.png', 'ruler.png', 'lock.svg'];
const dgitLogoFull = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3436.67 520" shape-rendering="crispEdges" class="footer-logo" aria-hidden="true" focusable="false"><g transform="translate(0 0) scale(43.3333)"><path fill="currentColor" d="M0 6h2v1h-2zM12 6h4v1h-4zM26 6h2v1h-2zM0 7h2v1h-2zM11 7h6v1h-6zM26 7h2v1h-2zM0 8h3v1h-3zM10 8h3v1h-3zM15 8h3v1h-3zM25 8h3v1h-3zM1 9h4v1h-4zM8 9h4v1h-4zM16 9h4v1h-4zM23 9h4v1h-4zM2 10h9v1h-9zM17 10h9v1h-9zM4 11h5v1h-5zM19 11h5v1h-5z"/><path fill="var(--dgit-slip, currentColor)" d="M5 0h5v1h-5zM20 0h5v1h-5zM3 1h9v1h-9zM18 1h9v1h-9zM2 2h4v1h-4zM9 2h4v1h-4zM17 2h4v1h-4zM24 2h4v1h-4zM1 3h3v1h-3zM11 3h3v1h-3zM16 3h3v1h-3zM26 3h3v1h-3zM1 4h2v1h-2zM12 4h6v1h-6zM27 4h2v1h-2zM1 5h2v1h-2zM13 5h4v1h-4zM27 5h2v1h-2z"/></g><path fill="currentColor" transform="translate(1516.67 104) scale(1)" d="M0 0H312V21H0ZM740 0H1068V21H740ZM1164 0H1360V21H1164ZM1440 0H1920V21H1440ZM0 21H400V26H0ZM740 21H1068V26H740ZM1164 21H1360V26H1164ZM1440 21H1920V26H1440ZM0 26H400V44H0ZM652 26H1068V44H652ZM1164 26H1360V44H1164ZM1440 26H1920V44H1440ZM0 44H100V68H0ZM312 44H400V68H312ZM652 44H740V68H652ZM1220 44H1304V68H1220ZM1604 44H1756V68H1604ZM0 68H100V88H0ZM312 68H488V88H312ZM572 68H740V88H572ZM1220 68H1304V88H1220ZM1604 68H1756V88H1604ZM0 88H100V99H0ZM400 88H488V99H400ZM572 88H664V99H572ZM1220 88H1304V99H1220ZM1604 88H1756V99H1604ZM0 99H100V143H0ZM400 99H488V143H400ZM572 99H664V143H572ZM1220 99H1304V143H1220ZM1636 99H1728V143H1636ZM0 143H100V164H0ZM400 143H488V164H400ZM572 143H664V164H572ZM852 143H1068V164H852ZM1220 143H1304V164H1220ZM1636 143H1728V164H1636ZM0 164H100V179H0ZM400 164H488V179H400ZM572 164H664V179H572ZM852 164H1068V179H852ZM1636 164H1728V179H1636ZM0 179H100V187H0ZM400 179H488V187H400ZM572 179H664V187H572ZM852 179H1068V187H852ZM1220 179H1304V187H1220ZM1636 179H1728V187H1636ZM0 187H100V224H0ZM400 187H488V224H400ZM572 187H664V224H572ZM976 187H1068V224H976ZM1220 187H1304V224H1220ZM1636 187H1728V224H1636ZM0 224H100V244H0ZM312 224H488V244H312ZM572 224H740V244H572ZM976 224H1068V244H976ZM1220 224H1304V244H1220ZM1636 224H1728V244H1636ZM0 244H100V268H0ZM312 244H400V268H312ZM652 244H740V268H652ZM976 244H1068V268H976ZM1220 244H1304V268H1220ZM1636 244H1728V268H1636ZM0 268H400V286H0ZM652 268H1068V286H652ZM1164 268H1360V286H1164ZM1636 268H1728V286H1636ZM0 286H400V291H0ZM740 286H1068V291H740ZM1164 286H1360V291H1164ZM1636 286H1728V291H1636ZM0 291H312V312H0ZM740 291H976V312H740ZM1164 291H1360V312H1164ZM1636 291H1728V312H1636Z"/></svg>';
const dgitMark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1256.67 520" shape-rendering="crispEdges" class="brand-logo" aria-hidden="true" focusable="false"><g transform="translate(0 0) scale(43.3333)"><path fill="currentColor" d="M0 6h2v1h-2zM12 6h4v1h-4zM26 6h2v1h-2zM0 7h2v1h-2zM11 7h6v1h-6zM26 7h2v1h-2zM0 8h3v1h-3zM10 8h3v1h-3zM15 8h3v1h-3zM25 8h3v1h-3zM1 9h4v1h-4zM8 9h4v1h-4zM16 9h4v1h-4zM23 9h4v1h-4zM2 10h9v1h-9zM17 10h9v1h-9zM4 11h5v1h-5zM19 11h5v1h-5z"/><path fill="var(--dgit-slip, currentColor)" d="M5 0h5v1h-5zM20 0h5v1h-5zM3 1h9v1h-9zM18 1h9v1h-9zM2 2h4v1h-4zM9 2h4v1h-4zM17 2h4v1h-4zM24 2h4v1h-4zM1 3h3v1h-3zM11 3h3v1h-3zM16 3h3v1h-3zM26 3h3v1h-3zM1 4h2v1h-2zM12 4h6v1h-6zM27 4h2v1h-2zM1 5h2v1h-2zM13 5h4v1h-4zM27 5h2v1h-2z"/></g></svg>';
const brand = '<a class="brand" href="index.html">' + dgitMark + '<span class="brand-wordmark dgit-wordmark"><span>DGIT<span class="wordmark-dot" aria-hidden="true">.</span></span></span></a>';
const dockTabs = [
  { page: 'index', label: 'Home', icon: 'home.svg' },
  { page: 'tracks', label: 'Tracks', icon: 'tracks.svg' },
  { page: 'learn', label: 'Learn', icon: 'learn.svg' },
  { page: 'practice', label: 'Practice', icon: 'practice.svg' },
  { page: 'start', label: 'Get started', icon: 'start.svg' }
];
const morePages = [
  { page: 'progression', label: 'Course progression', icon: 'certificate.png' },
  { page: 'leaderboard', label: 'Leaderboard', icon: 'trophy.svg' },
  { page: 'profile', label: 'Profile', icon: 'robot.png' }
];
const isLearnerPage = ['learn', 'course', 'practice', 'progression', 'leaderboard', 'profile'].includes(page);
const header = document.querySelector('header');
const footer = document.querySelector('footer');
const themeButton = `<button class="btn" id="theme" type="button" aria-label="Dark mode" aria-pressed="${state.dark === true}">${state.dark === true ? 'Light' : 'Dark'}</button>`;
const navPages = {tracks:'Tracks', learn:'Learn', practice:'Practice', progression:'Progress', leaderboard:'Leaderboard'};
const navLinks = `<nav class="navlinks" aria-label="Main">${Object.entries(navPages).map(([id,label])=>`<a href="${id}.html" ${(page === 'course' ? 'learn' : page)===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`;
const publicHeader = `<div class="wrap nav">${brand}${navLinks}<div class="actions">${themeButton}${button(state.started?'learn.html':'tracks.html',state.started?'My playbook':'Pick your track',true)}</div></div>`;
const footerColumns = [
  ['Learn', [['tracks.html', 'Tracks'], ['learn.html', 'Your learning path'], ['practice.html', 'Practice lab'], ['tracks.html#curriculum', 'Courses']]],
  ['Progress', [['progression.html', 'Course progression'], ['leaderboard.html', 'Leaderboard'], ['profile.html', 'Your profile']]],
  ['Start', [['start.html', 'Pick your track'], ['profile.html', 'Sign in or sign up']]]
];
const footerContent = `<div class="wrap site-footer">
    <div class="footer-about">
      <p class="footer-pitch">Five minutes a day is enough.</p>
      <p>Short lessons built around your job, real prompts, and feedback that tells you why.</p>
      <a class="btn primary footer-cta" href="start.html">Pick your track</a>
    </div>
    <nav class="footer-links" aria-label="Footer">${footerColumns.map(([title, links]) => `<div>
      <h2>${title}</h2>
      <ul>${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>
    </div>`).join('')}</nav>
  </div>
  <div class="footer-giant" aria-hidden="true">${dgitLogoFull}</div>
  <div class="wrap footer-bar"><span>© ${new Date().getFullYear()} DGIT, Don’t Get It Twisted</span><a href="#main">Back to top</a></div>`;

document.body.classList.toggle('dark',state.dark === true);
document.documentElement.classList.toggle('dark', state.dark === true);
const wordmarkLetters = setDgitWordmark();
footer.innerHTML = footerContent;
renderDock();
// The footer repeats every link, so the dock steps aside while the footer is on screen.
if ('IntersectionObserver' in window) {
  const dock = document.querySelector('.site-dock');
  if (dock) new IntersectionObserver(([entry]) => dock.classList.toggle('dock-away', entry.isIntersecting), {rootMargin: '0px 0px -20% 0px'})
    .observe(footer);
}
if (isLearnerPage) {
  document.body.classList.add('app-shell');
  header.innerHTML = `<div class="wrap app-header">
    ${brand}
    ${navLinks}
    <div class="app-stats" aria-label="Learning stats" role="group">
      <span class="stat">${pixelIcon('streak.svg')} <span data-stat="streak"></span></span>
      <span class="stat">${pixelIcon('xp.svg')} <span data-stat="xp"></span></span>
      <span class="stat">${pixelIcon('heart.png')} <span data-stat="hearts"></span></span>
    </div>
    <select id="app-track" aria-label="Learning track">
      ${Object.entries(roles).map(([id,item]) => `<option value="${id}" ${id === roleKey ? 'selected' : ''}>${item.name}</option>`).join('')}
    </select>
    ${themeButton}
  </div>`;
  document.querySelector('#app-track').onchange = event => {
    const track = getRole(event.currentTarget.value);
    state.role = track;
    save();
    location.href = 'learn.html?role=' + track;
  };
  updateShellStats();
} else {
  header.innerHTML = publicHeader;
}
const headerAccountCacheKey = 'dgit-header-account';

function readHeaderAccount(userId) {
  if (!userId) return null;
  try {
    const cached = JSON.parse(localStorage.getItem(headerAccountCacheKey));
    return cached?.userId === userId ? cached : null;
  } catch { return null; }
}

function paintHeaderAccount(control, appearance, signedIn) {
  const showName = Boolean(control.closest('.actions'));
  const signature = JSON.stringify([appearance, signedIn, showName]);
  if (control.dataset.appearance === signature) return;
  control.dataset.appearance = signature;
  control.classList.toggle('avatar-only', signedIn && !showName);
  control.replaceChildren();
  control.setAttribute('aria-label', signedIn ? 'Your account' : 'Sign in');
  if (!signedIn) {
    control.textContent = 'Sign in';
    return;
  }
  const avatar = document.createElement('span');
  avatar.className = 'avatar';
  if (appearance?.src) {
    const image = document.createElement('img');
    image.src = appearance.src;
    image.alt = '';
    if (appearance.pixel) image.className = 'avatar-pixel-icon';
    avatar.append(image);
  } else if (appearance?.text) {
    avatar.textContent = appearance.text;
  }
  control.append(avatar);
  if (showName) control.append(document.createTextNode(appearance?.name ?? 'Account'));
  if (appearance?.name) control.setAttribute('aria-label', 'Your account: ' + appearance.name);
}

function initializeHeaderAccount() {
  const actions = header.querySelector('.actions');
  const theme = header.querySelector('#theme');
  if (!actions && !theme) return;
  const control = document.createElement('button');
  control.id = 'account';
  control.className = 'btn account-button';
  control.type = 'button';
  control.disabled = true;
  if (actions) actions.prepend(control); else theme.before(control);
  paintHeaderAccount(control, readHeaderAccount(state.syncedFor), Boolean(state.syncedFor));
}

initializeHeaderAccount();
document.querySelector('#theme').onclick = event => {
  state.dark = document.body.classList.toggle('dark');
  document.documentElement.classList.toggle('dark', state.dark);
  event.currentTarget.setAttribute('aria-pressed',state.dark);
  event.currentTarget.textContent = state.dark ? 'Light' : 'Dark';
  save();
};

function renderDock() {
  const parentPage = page === 'course' ? 'learn' : page;
  const activeTab = dockTabs.findIndex(tab => tab.page === parentPage);
  const moreIndex = dockTabs.length;
  const selected = activeTab === -1 ? moreIndex : activeTab;
  const moreActive = selected === moreIndex;
  const dock = document.createElement('nav');
  dock.className = 'site-dock';
  dock.setAttribute('aria-label', 'Site navigation');
  dock.style.setProperty('--dock-count', moreIndex + 1);
  dock.style.setProperty('--dock-position', selected);
  dock.innerHTML = `
    <span class="dock-highlight" aria-hidden="true"></span>
    ${dockTabs.map((tab, index) => {
      const current = index === selected ? `data-highlighted aria-current="${page === tab.page ? 'page' : 'location'}"` : '';
      return `<a class="dock-tab" href="${tab.page}.html" data-dock-tab="${index}" ${current}>${pixelIcon(tab.icon)}<span>${tab.label}</span></a>`;
    }).join('')}
    <button class="dock-tab" type="button" popovertarget="dock-more" ${moreActive ? 'data-highlighted aria-current="location"' : ''}>
      ${pixelIcon('menu.svg')}<span>More</span>
    </button>
    <div class="dock-more" id="dock-more" popover>
      ${morePages.map(item => `<a href="${item.page}.html" data-dock-tab="${moreIndex}" ${page === item.page ? 'aria-current="page"' : ''}>${pixelIcon(item.icon)}<span>${item.label}</span></a>`).join('')}
    </div>`;
  footer.append(dock);

  const tabs = dock.querySelectorAll('.dock-tab');
  const menu = dock.querySelector('#dock-more');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const transitionMs = 240;
  dock.style.setProperty('--dock-duration', transitionMs + 'ms');
  let visibleTab = selected;
  let navigationTimer;

  function highlight(index) {
    tabs[visibleTab].removeAttribute('data-highlighted');
    tabs[index].setAttribute('data-highlighted', '');
    dock.style.setProperty('--dock-position', index);
    visibleTab = index;
  }

  dock.addEventListener('click', event => {
    const link = event.target.closest('a[data-dock-tab]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    clearTimeout(navigationTimer);
    const index = Number(link.dataset.dockTab);
    if (reducedMotion.matches || index === visibleTab) return;
    event.preventDefault();
    if (menu.matches(':popover-open')) menu.hidePopover();
    highlight(index);
    navigationTimer = setTimeout(() => { location.href = link.href; }, transitionMs);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && visibleTab !== selected) highlight(selected);
  });
}

function updateShellStats() {
  const streak = Number(state.streak) || 0;
  const labels = {
    streak: streak ? `<b class="pixel-num">${streak}</b> day streak` : 'Start your streak today',
    xp: `<b class="pixel-num">${Number(state.xp) || 0}</b> XP`,
    hearts: `<b class="pixel-num">${Number(state.hearts) || 0}</b> hearts`
  };
  header.querySelectorAll('[data-stat]').forEach(stat => {
    stat.innerHTML = labels[stat.dataset.stat];
  });
  document.querySelectorAll('.lesson-xp').forEach(xp => { xp.textContent = `${Number(state.xp) || 0} XP`; });
  document.querySelectorAll('.lesson-hearts').forEach(hearts => { hearts.outerHTML = heartsMarkup(state.hearts); });
}
const roleCards = () => Object.entries(roles).map(([id,item])=>`<a class="card" href="start.html?role=${id}" data-role="${id}"><span class="icon-frame" aria-hidden="true">${pixelIcon(item.icon)}</span><h3>${item.name}</h3><p>${item.work}</p><span class="link">Choose ${item.name}</span></a>`).join('');
const intro = (tag,title,description) => `<p class="eyebrow">${tag}</p><h1>${title}</h1><p class="lede">${description}</p>`;
const pageShell = (contents,narrow=false) => `<div class="wrap page ${narrow?'narrow':''}">${contents}</div>`;
const comparison = () => `<section class="panel" aria-labelledby="comparison-heading">
  <h2 id="comparison-heading">See what a clearer prompt changes</h2>
  <div class="compare" id="prompt-comparison">
    <p class="compare-copy" id="prompt-before"><span class="compare-readable">${vaguePrompt}</span><span class="compare-letters" aria-hidden="true"></span></p>
    <p class="compare-copy" id="prompt-after" aria-hidden="true"><span class="compare-readable"></span><span class="compare-letters" aria-hidden="true"></span></p>
  </div>
  <label for="compare-range">Drag to reveal the clearer prompt</label>
  <input id="compare-range" type="range" min="0" max="100" step="1" value="0" aria-valuetext="Before" aria-controls="prompt-comparison">
  <div class="compare-labels" aria-hidden="true"><span>Before</span><span>After</span></div>
  <section class="compare-results" aria-labelledby="response-heading">
    <h3 id="response-heading">How AI might respond</h3>
    <p class="muted" id="response-input"></p>
    <div class="compare-responses">
      <section><h4>Before response</h4><p id="response-before"></p></section>
      <section><h4>After response</h4><p id="response-after"></p></section>
    </div>
  </section>
</section>`;

function renderPromptLetters(prompt, text) {
  prompt.querySelector('.compare-readable').textContent = text;
  const fragment = document.createDocumentFragment();
  let index = 0;
  for (const character of text) {
    if (character === ' ') {
      fragment.append(document.createTextNode(' '));
    } else {
      const letter = document.createElement('span');
      letter.style.setProperty('--index', index);
      letter.textContent = character;
      fragment.append(letter);
    }
    index++;
  }
  prompt.querySelector('.compare-letters').replaceChildren(fragment);
  return index;
}

function bindComparison() {
  const range = document.querySelector('#compare-range');
  const track = document.querySelector('#role');
  const panel = document.querySelector('#prompt-comparison');
  const before = document.querySelector('#prompt-before');
  const after = document.querySelector('#prompt-after');
  const responseInput = document.querySelector('#response-input');
  const responseBefore = document.querySelector('#response-before');
  const responseAfter = document.querySelector('#response-after');
  let promptLength;

  function updateExample() {
    const currentRole = getRole(track.value);
    const {input, before: beforeReply, after: afterReply} = comparisonExamples[currentRole];
    promptLength = renderPromptLetters(after, roles[currentRole].example);
    responseInput.textContent = 'Sample context for both prompts: ' + input;
    responseBefore.textContent = beforeReply;
    responseAfter.textContent = afterReply;
    updateView();
  }

  function updateView() {
    const progress = Number(range.value);
    const showAfter = progress >= 50;
    panel.style.setProperty('--reveal', progress + '%');
    panel.style.setProperty('--cursor', progress / 100 * (promptLength + 3));
    const position = progress === 0 ? 'Before' : progress === 100 ? 'After' : progress + '% toward After';
    range.setAttribute('aria-valuetext', position);
    before.setAttribute('aria-hidden', showAfter);
    after.setAttribute('aria-hidden', !showAfter);
  }

  track.addEventListener('change', updateExample);
  range.addEventListener('input', updateView);
  renderPromptLetters(before, vaguePrompt);
  updateExample();
}
function setDgitWordmark() {
  if (!CSS.supports('mask-image', 'url("wordmark.png")')) return;

  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 312;
  const context = canvas.getContext('2d');
  if (!context) return;

  // Letterforms share a vertical grid, with stepped shoulders and offset cuts.
  const letters = [
    [ // D
      [0, 0, 2.5, 12], [2.5, 0, 5.3, 1.7], [7.8, 0.8, 2.2, 2.6],
      [10, 2.6, 2.2, 6.8], [7.8, 8.6, 2.2, 2.6], [2.5, 10.3, 5.3, 1.7]
    ],
    [ // G
      [18.5, 0, 8.2, 1.7], [16.3, 1, 2.2, 2.4], [14.3, 2.6, 2.3, 6.8],
      [16.3, 8.6, 2.2, 2.4], [18.5, 10.3, 5.9, 1.7], [24.4, 6.3, 2.3, 4.9],
      [21.3, 5.5, 5.4, 1.7]
    ],
    [ // I
      [29.1, 0, 4.9, 1.7], [30.5, 1.7, 2.1, 4.6],
      [30.5, 6.9, 2.1, 3.4], [29.1, 10.3, 4.9, 1.7]
    ],
    [ // T
      [36, 0, 12, 1.7], [40.1, 1.7, 3.8, 2.1],
      [40.9, 3.8, 2.3, 8.2]
    ]
  ];
  context.scale(40, 26);
  letters.forEach(strokes => strokes.forEach(stroke => context.fillRect(...stroke)));

  const root = document.documentElement;
  root.style.setProperty('--wordmark-mask', `url("${canvas.toDataURL()}")`);
  root.classList.add('has-dgit-wordmark');
  return letters.map(strokes => {
    const left = Math.min(...strokes.map(([x]) => x));
    const right = Math.max(...strokes.map(([x, , width]) => x + width));
    return {left: left / 48, width: (right - left) / 48};
  });
}

const techTracks = [
  {
    slug: 'python-ai', title: 'Python for AI and Data Science', icon: 'ai-brain.png',
    outcome: 'Build a data tool and automate a task with Python.',
    topics: 'Python, data analysis, AI-assisted coding, APIs, and automation.',
    project: 'Build a small app that reads a CSV, answers questions about the data, and exports a summary you can verify against the source.'
  },
  {
    slug: 'web-development', title: 'Web Development', icon: 'coding.png',
    outcome: 'Publish a website people can use and share.',
    topics: 'HTML, CSS, JavaScript, React, and deployment.',
    project: 'Build a responsive event site with a schedule and an interactive filter. Deploy it and check it on a phone.'
  },
  {
    slug: 'mobile-apps', title: 'Mobile App Development', icon: 'mobile.svg',
    outcome: 'Build an app you can try on your phone.',
    topics: 'React Native, device APIs, and App Store and Google Play release workflows.',
    project: 'Build a habit tracker with a home screen, a daily check-in, and local progress that survives restarting the app.'
  },
  {
    slug: 'game-development', title: 'Game Development', icon: 'arcade.png',
    outcome: 'Build a game you can share with friends.',
    topics: 'Game loops, physics, level design, sound, and multiplayer concepts.',
    project: 'Build a one-level arcade game with a clear goal, a scoring system, and a restart button. Ask someone to play it and revise one part from their feedback.'
  },
  {
    slug: 'electronics-robotics', title: 'Electronics & Robotics', icon: 'robot.png',
    outcome: 'Build a device that responds to its surroundings.',
    topics: 'Arduino, Raspberry Pi, sensors, motors, and embedded code.',
    project: 'Build a tabletop rover that uses a distance sensor to stop before it reaches an obstacle.'
  },
  {
    slug: '3d-modelling', title: '3D Modelling & Printing', icon: 'module.png',
    outcome: 'Design and print a part you can hold and use.',
    topics: 'Tinkercad, Fusion 360, slicing, FDM printing, and geometry.',
    project: 'Measure a cable and model a clip for it. Slice and print a test piece, then adjust the fit in the model.'
  }
];

function heartsMarkup(count) {
  const hearts = Math.max(0, Number(count) || 0);
  return `<span class="hearts lesson-hearts" role="img" aria-label="${hearts} heart${hearts === 1 ? '' : 's'}">${Array.from({length: Math.max(5, hearts)}, (_, i) =>
    `<img class="heart${i < hearts ? '' : ' lost'}" src="assets/img/icons/heart.png" alt="" width="20" height="20">`).join('')}</span>`;
}

function segmentBar(label, value, max) {
  return `<div class="seg-bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}">${
    Array.from({length: max}, (_, i) => `<span${i < value ? ' class="on"' : ''}></span>`).join('')}</div>`;
}

function setSegments(bar, value) {
  bar.setAttribute('aria-valuenow', value);
  bar.querySelectorAll('span').forEach((segment, i) => segment.classList.toggle('on', i < value));
}

// Answer choices share one look: a block with a lettered key.
const answerButton = (text, index, attribute) => `<button class="answer" type="button" ${attribute}="${index}"><span class="answer-key" aria-hidden="true">${'ABCD'[index]}</span><span>${text}</span></button>`;

function enableWordmarkDock(heading, header) {
  const destination = header.querySelector('.home-wordmark-destination');
  const wordmark = header.querySelector('.home-docked-wordmark');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  let progress = 0;
  let lastFrame;

  function update(timestamp) {
    frame = undefined;
    const scroll = Math.max(0, window.scrollY);
    const source = heading.getBoundingClientRect();
    const target = destination.getBoundingClientRect();
    const distance = Math.max(420, Math.min(720, source.height * 3.2));
    const intended = reducedMotion.matches ? Number(scroll > 0) : Math.min(1, scroll / distance);
    const elapsed = lastFrame === undefined ? 16 : Math.max(0, Math.min(50, timestamp - lastFrame));
    lastFrame = timestamp;
    progress = reducedMotion.matches
      ? intended
      : progress + (intended - progress) * (1 - Math.exp(-elapsed / 85));
    if (Math.abs(intended - progress) < 0.001) progress = intended;
    const moving = (scroll > 0 || progress > 0) && source.width > 0;

    header.classList.toggle('has-docked-wordmark', moving && progress === 1);
    heading.classList.toggle('wordmark-in-transit', moving);
    wordmark.hidden = !moving;
    destination.style.visibility = moving ? 'hidden' : '';
    if (!moving) return;

    const eased = progress * progress * (3 - 2 * progress);
    const scale = 1 + (target.width / source.width - 1) * eased;
    const x = source.left + (target.left - source.left) * eased;
    const startTop = source.top + scroll;
    const y = startTop + (target.top - startTop) * eased;
    wordmark.style.width = `${source.width}px`;
    wordmark.style.height = `${source.height}px`;
    wordmark.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    if (progress !== intended) scheduleUpdate();
  }

  function scheduleUpdate() {
    if (frame === undefined) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', scheduleUpdate, {passive: true});
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  reducedMotion.addEventListener('change', scheduleUpdate);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(scheduleUpdate).observe(heading);
  }
  update(performance.now());
}

// A real Finance question from the lesson data, playable on the homepage.
function sampleQuestion() {
  const lesson = roles.finance.modules[0];
  const check = lessonChecks[0];
  const choices = [lesson.wrong, check.distractor];
  choices.splice(check.correct, 0, lesson.answer);
  return `<article class="sample-q" data-role="finance" aria-labelledby="sample-question">
    <div class="sample-strip"><span class="icon-frame">${pixelIcon(roles.finance.icon)}</span><span>Finance: ${lesson.title}</span><span class="pixel-num">+20 XP</span></div>
    <div class="sample-body">
      <p class="sample-scenario">${lesson.scenario}</p>
      <h2 class="sample-question" id="sample-question">${check.question}</h2>
      <div class="answer-list" role="radiogroup" aria-labelledby="sample-question">${choices.map((choice, i) => answerButton(choice, i, 'data-sample')).join('')}</div>
      <div class="sample-result" role="status" hidden></div>
      <button class="btn primary" id="sample-check" type="button" disabled>Check</button>
    </div>
  </article>`;
}

function bindSampleQuestion(block) {
  const correct = lessonChecks[0].correct;
  const options = block.querySelectorAll('[data-sample]');
  const check = block.querySelector('#sample-check');
  const result = block.querySelector('.sample-result');
  let picked;
  options.forEach(option => {
    option.setAttribute('role', 'radio');
    option.setAttribute('aria-checked', 'false');
    option.onclick = () => {
      picked = Number(option.dataset.sample);
      options.forEach(other => other.setAttribute('aria-checked', String(other === option)));
      check.disabled = false;
    };
  });
  check.onclick = () => {
    const right = picked === correct;
    options.forEach(option => {
      const index = Number(option.dataset.sample);
      option.disabled = true;
      option.classList.toggle('correct', index === correct);
      option.classList.toggle('wrong', index === picked && !right);
    });
    result.className = 'sample-result ' + (right ? 'is-correct' : 'is-wrong');
    result.innerHTML = `<strong>${right ? 'Correct. That earns 20 XP in a real round.' : 'Not quite. The green answer is the one to use.'}</strong>
      <p>${lessonChecks[0].hint}</p>
      <button class="btn" type="button" id="sample-retry">Try again</button> <a href="start.html?role=finance">Play the Finance track</a>`;
    result.hidden = false;
    check.hidden = true;
    result.querySelector('#sample-retry').onclick = () => {
      picked = undefined;
      options.forEach(option => {
        option.disabled = false;
        option.classList.remove('correct', 'wrong');
        option.setAttribute('aria-checked', 'false');
      });
      result.hidden = true;
      check.hidden = false;
      check.disabled = true;
      options[0].focus();
    };
    result.querySelector('#sample-retry').focus();
  };
}

if (page === 'index') {
  const theme = header.querySelector('#theme');
  const top = document.createElement('div');
  top.className = 'wrap home-header';
  top.innerHTML = `<a class="brand home-brand" href="index.html" aria-label="DGIT home">${dgitMark}<span class="home-wordmark-destination dgit-wordmark" aria-hidden="true"><span>DGIT<span class="wordmark-dot">.</span></span></span></a>
    <div class="home-docked-wordmark dgit-wordmark" aria-hidden="true" hidden><span>DGIT<span class="wordmark-dot" aria-hidden="true">.</span></span></div>
    ${navLinks}
    <div class="actions home-controls"></div>`;
  top.querySelector('.home-controls').append(theme);
  header.replaceChildren(top);
  initializeHeaderAccount();
  const featuredCourses = courseCatalog.filter(course => course.format === 'self-paced');
  const certificateCourse = featuredCourses[0];
  main.innerHTML = `<section class="wrap home-hero">
      <div class="hero-copy">
        <h1 class="home-wordmark dgit-wordmark"><span>DGIT<span class="wordmark-dot" aria-hidden="true">.</span></span></h1>
        <p class="hero-headline">Don’t get it twisted.</p>
        <p class="hero-sub">Learn to use AI at work in five-minute rounds.</p>
        <a class="btn primary btn-lg" href="tracks.html">Pick your track</a>
      </div>
      ${sampleQuestion()}
    </section>
    <section class="wrap home-section" aria-labelledby="tracks-heading">
      <div class="section-head"><h2 id="tracks-heading">Pick the job you actually do</h2><p>Five tracks with three lessons each, written around real tasks.</p></div>
      <div class="track-blocks">${Object.entries(roles).map(([key, item], i) => `<a class="track-block${i < 2 ? ' big' : ''}" href="start.html?role=${key}" data-role="${key}">
        <span class="icon-frame">${pixelIcon(item.icon)}</span><h3>${item.name}</h3><p>${item.work}</p><span class="link-text">Start ${item.name}</span></a>`).join('')}</div>
    </section>
    <section class="ink-band home-section" id="how" aria-labelledby="how-heading"><div class="wrap">
      <h2 id="how-heading">One round, five minutes</h2>
      <ol class="round-steps">
        <li><span class="step-num">1</span><h3>Pick your job</h3><p>Choose a track, how often you use AI, and a daily goal.</p></li>
        <li><span class="step-num">2</span><h3>Read the situation</h3><p>Every lesson starts with a real task from that job.</p></li>
        <li><span class="step-num">3</span><h3>Choose the better instruction</h3><p>Pick what gets AI to do it right. A wrong pick costs a heart.</p></li>
        <li><span class="step-num">4</span><h3>Keep what works</h3><p>Earn 20 XP per lesson and save your best prompts in the practice lab.</p></li>
      </ol>
    </div></section>
    <section class="wrap home-section keep" aria-labelledby="keep-heading">
      <div class="keep-copy">
        <h2 id="keep-heading">Keep what you earn</h2>
        <p>Every understanding check you pass grows your course tree. Finish a course and you get a certificate you can print.</p>
        <a class="btn" href="progression.html">See your progression</a>
      </div>
      <div class="keep-art">
        <img class="keep-tree" src="assets/img/progression-tree.png" alt="" width="937" height="1678">
        <div class="cert-preview" aria-label="Certificate preview">
          <div class="certificate-emblems">${dgitMark}${pixelIcon('certificate.png')}</div>
          <h3>Certificate of completion</h3>
          <p><strong>${certificateCourse.title}</strong></p>
          <p>All ${certificateCourse.modules.length} understanding checks passed</p>
        </div>
      </div>
    </section>
    <section class="wrap home-section" id="home-courses" aria-labelledby="courses-heading">
      <div class="section-head"><h2 id="courses-heading">Courses</h2><p>Self-paced courses with understanding checks and a certificate at the end.</p></div>
      <div class="course-blocks">${featuredCourses.map(({id, title, level, modules}) => `<a class="course-block" href="course.html?id=${id}" data-course="${id}">
        <span class="icon-frame">${pixelIcon(courseArtwork[id - 1] ?? 'module.png')}</span><h3>${title}</h3><p class="muted">${level}, ${modules.length} modules</p></a>`).join('')}</div>
      <a class="btn" href="tracks.html#curriculum">Browse all ${courseCatalog.length} courses</a>
    </section>`;
  bindSampleQuestion(main.querySelector('.sample-q'));
  window.playSiteIntro?.(main.querySelector('.home-wordmark'), wordmarkLetters);
  enableWordmarkDock(main.querySelector('.home-wordmark'), header);
}
if (page === 'tracks') {
  const techTrack = techTracks.find(track => track.slug === query.get('tech'));
  if (techTrack) {
    const {title, outcome, topics, project} = techTrack;
    document.title = `${title} • DGIT`;
    main.innerHTML = pageShell(`<a class="btn tech-track-back" href="tracks.html#tech-tracks">All tech tracks</a>
      ${intro('Tech track', title, outcome)}
      <section class="panel" aria-labelledby="starter-project"><h2 id="starter-project">Starter project</h2><p>${project}</p></section>
      <section class="panel" aria-labelledby="track-topics"><h2 id="track-topics">Tools and topics</h2><p>${topics}</p></section>`, true);
  } else {
    main.innerHTML = pageShell(`${intro('Learning tracks','AI for your field','Pick a track to practice the tasks you already work on.')}<div class="grid accent-card-grid role-card-grid">${roleCards()}</div><section class="section curriculum" id="curriculum">
      <h2>Course curriculum</h2>
      <div class="grid curriculum-grid accent-card-grid">${courseCatalog.map(course => `<article class="card" id="course-${course.id}">
        <div class="course-card-meta"><p class="eyebrow">${course.level} &middot; ${course.modules.length} modules</p>${pixelIcon(courseArtwork[course.id - 1] ?? 'module.png')}</div>
        <h3>${course.title}</h3><p>${course.description}</p>
        ${course.projectTitle ? `<p><strong>Final project</strong> &middot; ${course.projectTitle}</p>` : ''}
        ${button('course.html?id=' + course.id, course.format === 'self-paced' ? 'Open course' : 'View outline', course.format === 'self-paced')}
      </article>`).join('')}</div>
    </section>
    <section class="tech-tracks" id="tech-tracks" aria-labelledby="tech-tracks-heading">
      <h2 id="tech-tracks-heading">Tech tracks</h2>
      <p class="muted">Find a project you’d like to build and explore the tools you’ll need.</p>
      <div class="grid">${techTracks.map(({slug, title, outcome, topics, icon: artwork}) => `<a class="card tech-track-card" href="tracks.html?tech=${slug}" aria-labelledby="tech-${slug}">
        <div class="tech-card-heading"><h3 id="tech-${slug}">${title}</h3>${pixelIcon(artwork)}</div>
        <p class="tech-track-outcome">${outcome}</p>
        <p class="tech-track-topics">${topics}</p>
        <span class="tech-track-action">Explore track</span>
      </a>`).join('')}</div>
    </section>`);
  }
}
if (page === 'start') {
  main.innerHTML = pageShell(`${intro('Get started','Build your AI playbook','Choose your role, tell us how often you use AI, and set a daily target.')}
    <form id="setup" class="panel">
      <label for="role">Your track</label><select id="role" name="role">${Object.entries(roles).map(([id,item]) => `<option value="${id}" ${id === roleKey ? 'selected' : ''}>${item.name}</option>`).join('')}</select>
      <label for="level">AI comfort level</label><select id="level" name="level">${Object.keys(comfortLevels).map(level => `<option ${level === getComfortLevel(state.level) ? 'selected' : ''}>${level}</option>`).join('')}</select>
      <label for="goal">Daily time goal</label><select id="goal" name="goal">${dailyGoals.map(minutes => `<option value="${minutes}" ${minutes === getDailyGoal(state.goal) ? 'selected' : ''}>${minutes} minutes</option>`).join('')}</select>
      <button class="btn primary">Build my playbook</button>
    </form>${comparison()}`, true);
  bindComparison();
  document.querySelector('#setup').onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    Object.assign(state,{role:getRole(form.get('role')), level:getComfortLevel(form.get('level')),goal:getDailyGoal(form.get('goal')),started:true});
    save();
    event.currentTarget.classList.add('building');
    const {chapters} = buildPlaybook(state.role, state.level);
    event.currentTarget.innerHTML = `<h2 role="status">Building your AI playbook</h2><ul class="assembly" aria-hidden="true">${chapters.map(({title}, position) => `<li style="--step:${position}">${title}</li>`).join('')}</ul>`;
    setTimeout(()=>location.href='learn.html',matchMedia('(prefers-reduced-motion: reduce)').matches?0:1450);
  };
}
function progressBar(label, value, max) {
  return segmentBar(label, value, max);
}

let sheetReturnFocus;
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  sheetReturnFocus?.focus();
  sheetReturnFocus = undefined;
});

// Centred dialog for account panels (account.js, profile.js).
function openDialog(content) {
  dialog.classList.remove('bottom-sheet', 'lesson-sheet');
  dialog.removeAttribute('aria-labelledby');
  dialog.innerHTML = '<form method="dialog"><button class="btn close" aria-label="Close">×</button></form>' + content;
  if (!dialog.open) dialog.showModal();
}

function openSheet(title, content, returnFocus) {
  dialog.classList.remove('sheet', 'lesson-sheet');
  sheetReturnFocus = returnFocus;
  dialog.classList.add('bottom-sheet');
  dialog.setAttribute('aria-labelledby', 'sheet-title');
  dialog.innerHTML = `<div class="sheet-header">
    <h2 id="sheet-title" tabindex="-1" autofocus>${title}</h2>
    <form method="dialog"><button class="btn sheet-close" type="submit" aria-label="Close">×</button></form>
  </div>${content}`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('#sheet-title').focus();
}

function openFirstLessonReward(returnFocus, preview) {
  openSheet('You earned 20 XP!', `<div class="reward-banner">${pixelIcon('flag.png')}<p class="eyebrow">First lesson complete</p></div>
    <p>Your XP and streak are saved in this browser.</p>
    ${preview ? `<div class="reward-signup">
      <p class="eyebrow">Sign-up preview</p>
      <h3>Save your XP and streak</h3>
      <fieldset class="reward-signup-options">
        <legend class="sr-only">Choose a sign-up method</legend>
        <button class="btn primary" id="reward-google" type="button">Continue with Google</button>
        <button class="btn" id="reward-email-toggle" type="button" aria-expanded="false" aria-controls="reward-email-form">Continue with email</button>
        <form id="reward-email-form" hidden>
          <label for="reward-email">Email address</label>
          <input id="reward-email" type="email" name="email" autocomplete="email" placeholder="name@example.com" required>
          <button class="btn primary" type="submit">Continue</button>
        </form>
      </fieldset>
      <p class="reward-signup-status" role="status"></p>
    </div>` : ''}
    <form method="dialog"><button class="btn ${preview ? '' : 'primary'}" id="reward-guest" type="submit">Continue as guest</button></form>`, returnFocus);

  if (!preview) return;

  const panel = dialog.querySelector('.reward-signup');
  const options = panel.querySelector('fieldset');
  const google = panel.querySelector('#reward-google');
  const emailToggle = panel.querySelector('#reward-email-toggle');
  const emailForm = panel.querySelector('#reward-email-form');
  const status = panel.querySelector('[role="status"]');
  let failNext = preview === 'error';

  emailToggle.onclick = () => {
    emailForm.hidden = !emailForm.hidden;
    emailToggle.setAttribute('aria-expanded', String(!emailForm.hidden));
    if (!emailForm.hidden) emailForm.elements.email.focus();
  };

  async function simulateSignup(method, trigger) {
    if (options.disabled) return;
    options.disabled = true;
    options.setAttribute('aria-busy', 'true');
    status.textContent = method === 'Google' ? 'Connecting to Google…' : 'Checking your email…';
    await new Promise(resolve => setTimeout(resolve, 500));
    if (!panel.isConnected || !dialog.open) return;

    options.removeAttribute('aria-busy');
    options.disabled = false;
    if (failNext) {
      failNext = false;
      status.textContent = 'Sign-up couldn’t finish. Try again or continue as a guest.';
      trigger.focus();
      return;
    }

    emailForm.reset();
    options.hidden = true;
    status.textContent = `${method} sign-up preview complete. Your progress stays in this browser.`;
    dialog.querySelector('#reward-guest').focus();
  }

  google.onclick = () => simulateSignup('Google', google);
  emailForm.onsubmit = event => {
    event.preventDefault();
    simulateSignup('Email', event.submitter ?? emailForm.querySelector('button'));
  };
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
  updateShellStats();
}

function buildPlaybook(track, comfortLevel) {
  const {difficulty, order} = comfortLevels[getComfortLevel(comfortLevel)];
  const {modules} = roles[track];
  return { difficulty, chapters: order.map(index => ({ ...modules[index], index })) };
}

function renderCourseProgression() {
  const courses = courseCatalog.filter(course => course.format === 'self-paced');
  const entries = courses.map(course => {
    const progress = getCourseProgress(course);
    return {course, progress, complete: courseIsComplete(course, progress)};
  });
  const completed = entries.filter(entry => entry.complete);

  main.innerHTML = pageShell(`<section class="course-progression" aria-labelledby="course-progression-heading">
    <div class="sectionline">
      <div><h1 id="course-progression-heading">Course progression</h1>
        <p class="muted">${completed.length} of ${courses.length} self-paced courses completed</p></div>
      ${button('tracks.html#curriculum', 'Browse courses')}
    </div>
    <p class="course-tree-intro muted">Complete the understanding checks in each course to unlock its certificate.</p>
    <div class="course-tree" style="--branch-count:${entries.length}">
      <div class="course-tree-art" aria-hidden="true">
        <div class="course-tree-crown"></div>
        <div class="course-tree-trunk">${entries.map(() => '<span class="course-tree-segment"></span>').join('')}</div>
        <div class="course-tree-root"></div>
      </div>
      <ol class="course-tree-branches" role="list">
        ${entries.slice().reverse().map(({course, progress, complete}, index) => {
          const active = progress.checks.length > 0;
          const status = complete ? 'complete' : active ? 'active' : 'locked';
          const courseLink = 'course.html?id=' + course.id;
          return `<li class="course-branch ${status}" style="--branch-row:${index + 1}">
            <div class="course-branch-arm" aria-hidden="true">
              <div class="tree-branch-growth">
                <span class="tree-branch-wood"></span>
              </div>
            </div>
            <div class="branch-card-reveal">
            ${complete ? `<article class="completion-card">
              <p class="completion-meta"><span>${progress.completedAt ? courseCompletionDate(progress.completedAt) : 'Course completed'}</span><span>${course.level}</span></p>
              <div class="completion-card-heading"><h3>${course.title}</h3>${pixelIcon('certificate.png')}</div>
              <p>${course.modules.length} understanding checks passed</p>
              <div class="actions">${button(courseLink, 'Review course')}
                ${button(courseLink + '&amp;certificate=1', 'View certificate', true)}</div>
            </article>` : `<article class="course-branch-card">
              <div class="course-branch-heading">
                <h2>${course.title}</h2>
                ${pixelIcon('lock.svg')}
              </div>
              <p class="course-branch-status">${active ? 'In progress' : 'Not started'}</p>
              ${progressBar(course.title + ' progress', progress.checks.length, course.modules.length)}
              <p class="muted">${progress.checks.length} of ${course.modules.length} understanding checks complete</p>
              <div class="actions">${button(courseLink, active ? 'Resume course' : 'Start course', true)}</div>
            </article>`}
            </div>
          </li>`;
        }).join('')}
      </ol>
    </div>
  </section>`);

}

function renderLearn() {
  const {difficulty, chapters} = buildPlaybook(roleKey, state.level);
  const done = state.completed[roleKey] || [];
  const next = chapters.find(chapter => !done.includes(chapter.index))?.index;
  main.innerHTML = pageShell(`${intro('Your playbook',role.name,'Work through your chapters and put each new skill into practice.')}
    <div class="actions learn-actions">${button('progression.html', 'View course progression')}</div>
    <section class="panel">
      <h2>Chapter selection</h2>
      ${progressBar('Track progress', done.length, chapters.length)}
      <p class="muted">${done.length} of ${chapters.length} chapters complete · ${difficulty} practice</p>
      <ol class="skill-map" role="list">${chapters.map(({index, title}, position) => {
        const status = done.includes(index) ? 'complete' : index === next ? 'current' : 'locked';
        const marker = status === 'locked' ? pixelIcon('lock.svg') : position + 1;
        return `<li class="skill-step ${status}" ${status === 'current' ? 'aria-current="step"' : ''}>
          <span class="skill-node" aria-hidden="true">${marker}</span>
          <div class="skill-chapter">
            <h3>${title}${status === 'complete' ? '<span class="sr-only">, completed</span>' : ''}</h3>
            <button type="button" class="btn ${status === 'current' ? 'primary' : ''}" data-lesson="${index}" ${status === 'locked' ? 'disabled' : ''}>${status === 'complete' ? 'Review' : status === 'current' ? 'Start lesson' : 'Locked'}</button>
          </div>
        </li>`;
      }).join('')}</ol>
    </section>`, true);
  main.querySelectorAll('[data-lesson]:enabled').forEach(control => {
    control.onclick = () => showLesson(Number(control.dataset.lesson), control);
  });
}
function showLesson(index, opener) {
  const review = (state.completed[roleKey] || []).includes(index);
  const {difficulty} = buildPlaybook(roleKey, state.level);
  const lesson = role.modules[index];
  const check = lessonChecks[index];
  const choices = [lesson.wrong, check.distractor];
  choices.splice(check.correct, 0, lesson.answer);
  if (difficulty === 'Challenge') choices.push(lesson.shortcut);
  const scenario = `<div class="scenario-block"><p>${lesson.scenario}</p>${difficulty === 'Challenge' ? `<p>${lesson.complication}</p>` : ''}</div>`;
  dialog.classList.remove('sheet', 'bottom-sheet');
  dialog.classList.add('lesson-sheet');
  dialog.setAttribute('aria-labelledby', 'sheet-title');
  sheetReturnFocus = opener;
  dialog.innerHTML = `<div class="lesson-bar"><div class="lesson-top">
      <form method="dialog"><button class="btn" type="submit">Exit</button></form>
      ${segmentBar('Lesson step', 1, 2)}
      ${heartsMarkup(state.hearts)}
      <span class="lesson-xp pixel-num">${Number(state.xp) || 0} XP</span>
    </div></div>
    <div class="lesson-body"><div class="lesson-column">
      <div class="lesson-meta"><span class="track-tag" data-role="${roleKey}">${pixelIcon(role.icon)}${role.name}</span><span class="muted">${difficulty} practice</span></div>
      <h2 id="sheet-title" tabindex="-1">${lesson.title}</h2>
      <div id="lesson-step">${scenario}
        ${difficulty === 'Guided' ? `<p class="lesson-hint"><strong>Hint:</strong> ${check.hint}</p>` : ''}
      </div>
    </div></div>
    <div class="lesson-bottom"><div class="lesson-bottom-inner">
      <p class="feedback" role="status"></p>
      <button id="check" class="btn primary" type="button">Check my understanding</button>
    </div></div>`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('#sheet-title').focus();
  dialog.querySelector('#check').onclick = () => {
    setSegments(dialog.querySelector('.seg-bar'), 2);
    dialog.querySelector('#lesson-step').innerHTML = `${scenario}<p class="lesson-question" id="lesson-question" tabindex="-1">${check.question}</p>
      <div class="answer-list">${choices.map((option, i) => answerButton(option, i, 'data-option')).join('')}</div>`;
    dialog.querySelector('.lesson-bottom-inner').innerHTML = `<p class="feedback" role="status">Pick the instruction you would give.</p>
      <button class="btn primary" id="finish" type="button" disabled>${review ? 'Close review' : 'Continue'}</button>`;
    dialog.querySelector('#lesson-question').focus();
    const options = dialog.querySelectorAll('[data-option]');
    const bottom = dialog.querySelector('.lesson-bottom');
    const feedback = bottom.querySelector('.feedback');
    const finish = dialog.querySelector('#finish');
    options.forEach(control => control.onclick = () => {
      window.dgitAccount?.answered?.(roleKey + '-' + (index + 1), Number(control.dataset.option));
      if (Number(control.dataset.option) === check.correct) {
        feedback.textContent = review ? 'Correct.' : 'Correct. Continue to collect 20 XP.';
        bottom.className = 'lesson-bottom is-correct';
        control.classList.add('correct');
        finish.disabled = false;
        options.forEach(option => { option.disabled = true; });
        finish.focus();
        return;
      }
      if (!review && state.hearts>0) {
        state.hearts--;
        save();
        updateShellStats();
      }
      feedback.textContent = 'Not quite. ' + check.hint;
      bottom.className = 'lesson-bottom is-wrong';
      control.classList.add('wrong');
      control.disabled = true;
      dialog.querySelector('[data-option]:enabled').focus();
    });
    finish.onclick = () => {
      if (!review) {
        completeLesson(roleKey,index);
        renderLearn();
        window.dgitAccount?.lessonCompleted?.();
        sheetReturnFocus = main.querySelector('.current [data-lesson]') ?? main.querySelector(`[data-lesson="${index}"]`);
        if (Object.values(state.completed).flat().length === 1) {
          // Signed-out learners get the real save-your-progress sheet (#24).
          if (!window.dgitAccount?.offerSave?.()) openFirstLessonReward(sheetReturnFocus);
          return;
        }
      }
      dialog.close();
    };
  };
}
if (page === 'learn') {
  renderLearn();
  const signupPreview = query.get('signup-preview');
  if (signupPreview === 'success' || signupPreview === 'error') {
    const lesson = main.querySelector('.current [data-lesson]') ?? main.querySelector('[data-lesson]');
    openFirstLessonReward(lesson, signupPreview);
  }
}
if (page === 'progression') renderCourseProgression();
if (page === 'leaderboard') {
  main.innerHTML = pageShell(`
    <div class="pixel-page-heading"><h1>Leaderboard</h1>${pixelIcon('crown.png')}</div>
    <section class="panel">
      <h2>Your XP</h2>
      <p><strong class="xp-total" id="leaderboard-xp"></strong> earned on this device.</p>
      <p class="muted">Shared rankings aren’t available yet.</p>
      ${button('learn.html', 'Continue learning', true)}
    </section>`, true);
  main.querySelector('#leaderboard-xp').textContent = `${state.xp} XP`;
}
if (page === 'profile') {
  main.innerHTML = pageShell(`
    <div class="pixel-page-heading"><h1>Profile</h1>${pixelIcon('robot.png')}</div>
    <section class="panel">
      <h2>Learning preferences</h2>
      <dl class="profile-details">
        <dt>Track</dt><dd>${role.name}</dd>
        <dt>AI comfort level</dt><dd>${getComfortLevel(state.level)}</dd>
        <dt>Daily goal</dt><dd>${getDailyGoal(state.goal)} minutes</dd>
      </dl>
      ${button('start.html?role=' + roleKey, 'Edit learning preferences')}
    </section>`, true);
}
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
