const studies = [
  {
    id: 'design-tools', title: 'How product teams use design tools', format: 'Interview',
    reward: 90, minutes: 45, skills: 'Figma · Product design',
    description: 'Talk through how your team moves from early designs to developer handoff in a remote video interview.',
    eligibility: 'Product designers and design leads who use Figma weekly.',
  },
  {
    id: 'ai-writing', title: 'Evaluate AI writing assistants', format: 'AI task',
    reward: 60, minutes: 30, skills: 'AI tools · Writing',
    description: 'Compare short responses from AI writing tools and explain which ones are more useful for everyday work.',
    eligibility: 'Professionals who have used an AI writing assistant in the past three months.',
  },
  {
    id: 'remote-work', title: 'Tools for distributed teams', format: 'Survey',
    reward: 25, minutes: 15, skills: 'Remote work · Collaboration',
    description: 'Answer questions about the tools you use to communicate and coordinate work across time zones.',
    eligibility: 'People who collaborate remotely with teammates in at least two time zones.',
  },
  {
    id: 'cloud-workflow', title: 'Cloud deployment workflows', format: 'Interview',
    reward: 120, minutes: 60, skills: 'Engineering · DevOps',
    description: 'Walk a researcher through how your team moves a typical change from development to production.',
    eligibility: 'Engineers who have deployed an application to a cloud platform in the past six months.',
  },
  {
    id: 'payment-tools', title: 'Digital payments for independent workers', format: 'Survey',
    reward: 35, minutes: 20, skills: 'Freelancing · Finance',
    description: 'Describe how you receive payments and keep track of invoices in your independent work.',
    eligibility: 'Freelancers and contractors who invoice clients directly.',
  },
  {
    id: 'image-captions', title: 'Review AI-generated image captions', format: 'AI task',
    reward: 45, minutes: 25, skills: 'Accessibility · Content',
    description: 'Review a set of image captions and flag details that are unclear, inaccurate or missing.',
    eligibility: 'Fluent English readers comfortable evaluating short written descriptions.',
  },
];

const previousActivity = [
  { title: 'Research workflows in SaaS teams', detail: 'Interview · $85', status: 'In review' },
  { title: 'Getting started with analytics tools', detail: 'Interview · $75', status: 'Completed' },
  { title: 'Making AI suggestions more useful', detail: 'AI task · $105', status: 'Completed' },
  { title: 'How teams document decisions', detail: 'Interview · $60', status: 'Completed' },
];

const pages = { overview: 'Overview', opportunities: 'Opportunities', applications: 'Applications' };
const storagePrefix = 'terac-demo-application:';
const search = document.querySelector('#study-search');
const format = document.querySelector('#study-format');
const sort = document.querySelector('#study-sort');
const dialog = document.querySelector('#study-dialog');
const dialogContent = document.querySelector('#dialog-content');
const notice = document.querySelector('#notice');
let applied = readApplications();
let selectedStudy;
let noticeTimer;

function readApplications() {
  try {
    const records = studies.map(({ id }) => ({ id, savedAt: Number(localStorage.getItem(storagePrefix + id)) }));
    return new Set(records.filter(record => record.savedAt > 0)
      .sort((a, b) => a.savedAt - b.savedAt)
      .map(record => record.id));
  } catch {
    // The demo can still accept applications for this session.
  }
  return new Set();
}

function pill(label) {
  return `<span class="pill ${label.toLowerCase().replaceAll(' ', '-')}">${label}</span>`;
}

function studyCard(study) {
  return `<article class="study-card">
    <div class="card-top">${pill(study.format)}<strong class="reward">$${study.reward}</strong></div>
    <h3>${study.title}</h3>
    <p>${study.skills}</p>
    <div class="card-bottom"><span>${study.minutes} min · Remote</span>
      <button class="text-link" type="button" data-study="${study.id}" aria-label="View details for ${study.title}">
        ${applied.has(study.id) ? 'Applied' : 'View details'} <span class="arrow-up-right" aria-hidden="true"></span>
      </button>
    </div>
  </article>`;
}

function renderOpportunities() {
  const query = search.value.trim().toLowerCase();
  const results = studies.filter(study =>
    (!format.value || study.format === format.value) &&
    `${study.title} ${study.skills} ${study.description}`.toLowerCase().includes(query)
  );
  if (sort.value === 'reward') results.sort((a, b) => b.reward - a.reward);
  if (sort.value === 'duration') results.sort((a, b) => a.minutes - b.minutes);

  document.querySelector('#result-count').textContent = `${results.length} ${results.length === 1 ? 'study' : 'studies'}`;
  document.querySelector('#opportunity-list').innerHTML = results.length
    ? results.map(studyCard).join('')
    : '<p class="empty">No matching studies. Try another search or format.</p>';
}

function renderActivity() {
  const submissions = [...applied].reverse().map(id => {
    const study = studies.find(item => item.id === id);
    return { title: study.title, detail: `${study.format} · $${study.reward}`, status: 'Applied' };
  });
  const activity = [...submissions, ...previousActivity];
  const row = item => `<article class="application-row"><div><h3>${item.title}</h3><p>${item.detail}</p></div>${pill(item.status)}</article>`;
  document.querySelector('#active-count').textContent = applied.size + 1;
  document.querySelector('#application-list').innerHTML = activity.map(row).join('');
  document.querySelector('#recent-activity').innerHTML = activity.slice(0, 2).map(row).join('');
  document.querySelector('#recommended').innerHTML = studies.slice(0, 3).map(studyCard).join('');
}

function showPage(moveFocus = false) {
  const page = Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
  document.querySelector('#breadcrumb').textContent = pages[page];
  document.title = `${pages[page]} — Terac Expert Workspace`;

  for (const view of document.querySelectorAll('[data-view]')) {
    view.hidden = view.dataset.view !== page;
    if (!view.hidden && moveFocus) {
      const heading = view.querySelector('h1');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  for (const link of document.querySelectorAll('[data-page]')) {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

function showStudy(study) {
  selectedStudy = study;
  dialogContent.innerHTML = `${pill(study.format)}
    <h2 id="dialog-title">${study.title}</h2>
    <p>${study.description}</p>
    <dl><div><dt>Reward</dt><dd>$${study.reward}</dd></div><div><dt>Duration</dt><dd>${study.minutes} min</dd></div><div><dt>Location</dt><dd>Remote</dd></div></dl>
    <h3>Who can apply</h3><p>${study.eligibility}</p>
    ${applied.has(study.id)
      ? '<p class="applied-message"><strong>Application saved</strong></p>'
      : '<button type="button" class="button primary" data-apply>Apply in demo <span class="arrow-up-right" aria-hidden="true"></span></button>'}`;
  dialog.showModal();
}

function applyForStudy() {
  if (!selectedStudy || applied.has(selectedStudy.id)) return;
  applied.add(selectedStudy.id);
  let message = 'Application saved. Track it under Applications.';
  try {
    localStorage.setItem(storagePrefix + selectedStudy.id, String(Date.now()));
  } catch {
    message = 'Application added for this session.';
  }

  dialog.close();
  renderActivity();
  renderOpportunities();
  document.querySelector(`[data-view]:not([hidden]) [data-study="${selectedStudy.id}"]`)?.focus();

  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 4500);
}

document.querySelector('#study-filters').addEventListener('submit', event => event.preventDefault());
search.addEventListener('input', renderOpportunities);
format.addEventListener('change', renderOpportunities);
sort.addEventListener('change', renderOpportunities);
window.addEventListener('hashchange', () => showPage(true));
window.addEventListener('storage', event => {
  if (event.key !== null && !event.key.startsWith(storagePrefix)) return;
  applied = readApplications();
  renderActivity();
  renderOpportunities();
});
document.querySelector('#workspace-content').addEventListener('click', event => {
  const button = event.target.closest('[data-study]');
  if (button) showStudy(studies.find(study => study.id === button.dataset.study));
});
dialog.addEventListener('click', event => {
  if (event.target.closest('[data-apply]')) applyForStudy();
});

renderActivity();
renderOpportunities();
showPage();
