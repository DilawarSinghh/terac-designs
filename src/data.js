export const opportunities = [
  { id: 'design-tools', title: 'How product teams use design tools', field: 'Engineering', type: 'Interview', minutes: 45, rate: 120, reward: 90, tags: 'Figma · Product design', detail: 'Talk through how your team moves from early designs to developer handoff.', eligibility: 'Product designers and design leads who use Figma weekly.' },
  { id: 'ai-writing', title: 'Evaluate AI writing assistants', field: 'Academia', type: 'AI task', minutes: 30, rate: 120, reward: 60, tags: 'Writing · AI tools', detail: 'Compare short responses from AI writing tools and explain which responses are more useful.', eligibility: 'Professionals who have used an AI writing assistant in the past three months.' },
  { id: 'remote-work', title: 'Tools for distributed teams', field: 'Engineering', type: 'Survey', minutes: 15, rate: 100, reward: 25, tags: 'Collaboration · Remote work', detail: 'Answer questions about how you communicate and coordinate across time zones.', eligibility: 'People who collaborate with teammates in at least two time zones.' },
  { id: 'cloud-workflow', title: 'Cloud deployment workflows', field: 'Engineering', type: 'Interview', minutes: 60, rate: 120, reward: 120, tags: 'DevOps · Platform', detail: 'Walk a researcher through how your team moves a typical change from development to production.', eligibility: 'Engineers who have deployed an application to a cloud platform in the past six months.' },
  { id: 'payment-tools', title: 'Payment tools for independent workers', field: 'Finance', type: 'Survey', minutes: 20, rate: 105, reward: 35, tags: 'Fintech · Invoicing', detail: 'Describe how you receive payments and track invoices in your independent work.', eligibility: 'Freelancers and contractors who invoice clients directly.' },
  { id: 'image-captions', title: 'Review AI-generated image captions', field: 'Academia', type: 'AI task', minutes: 25, rate: 108, reward: 45, tags: 'Accessibility · Content', detail: 'Flag details that are unclear, inaccurate, or missing from AI-generated image descriptions.', eligibility: 'Fluent English readers comfortable evaluating short written descriptions.' },
  { id: 'clinical-review', title: 'Evaluate clinical summary accuracy', field: 'Medicine', type: 'AI task', minutes: 45, rate: 160, reward: 120, tags: 'Clinical practice · Patient notes', detail: 'Compare sample summaries and flag missing clinical context in fictional records.', eligibility: 'Licensed clinicians with at least three years of post-training experience.' },
  { id: 'contract-review', title: 'Evaluate AI-generated contract summaries', field: 'Law', type: 'AI task', minutes: 45, rate: 140, reward: 105, tags: 'Commercial law · Contracts', detail: 'Review summaries of fictional commercial agreements and flag any missing or misstated terms.', eligibility: 'Legal professionals with experience reviewing commercial agreements.' },
];

export const monthly = [
  { name: 'Jul', earned: 110, spend: 380 }, { name: 'Aug', earned: 155, spend: 570 },
  { name: 'Sep', earned: 175, spend: 425 }, { name: 'Oct', earned: 205, spend: 920 },
  { name: 'Nov', earned: 275, spend: 760 }, { name: 'Dec', earned: 320, spend: 1240 },
];

export const payouts = [
  { id: 'PT-2048', date: 'Dec 12, 2026', study: 'Cloud reliability interviews', amount: 320, status: 'Processing' },
  { id: 'PT-1930', date: 'Nov 28, 2026', study: 'Research workflows in SaaS', amount: 275, status: 'Paid' },
  { id: 'PT-1876', date: 'Oct 30, 2026', study: 'AI suggestion evaluation', amount: 205, status: 'Paid' },
  { id: 'PT-2072', date: 'Dec 15, 2026', study: 'Interface quality review', amount: 90, status: 'In review' },
];

export const studyStatuses = ['Draft', 'Recruiting', 'In progress', 'Complete'];
export const initialStudies = [
  { id: 'risk', title: 'Risk model evaluation', field: 'Finance', status: 'Draft', target: 8, count: 0, screening: 'Experience assessing risk models', rate: 120 },
  { id: 'clinical', title: 'Clinical summary evaluation', field: 'Medicine', status: 'Recruiting', target: 10, count: 4, screening: 'Licensed clinicians with three years of experience', rate: 160 },
  { id: 'search', title: 'AI search relevance study', field: 'Engineering', status: 'In progress', target: 12, count: 8, screening: 'Experience with search relevance', rate: 110 },
  { id: 'writing', title: 'Writing assistant comparison', field: 'Academia', status: 'Complete', target: 10, count: 10, screening: 'Experience using AI tools for writing', rate: 90 },
];
export const profiles = [
  { id: 'E-0184', field: 'Engineering', role: 'Staff platform engineer', years: 12, rate: 145, score: 97, tags: ['Identity', 'Work history', 'Email'] },
  { id: 'E-0322', field: 'Medicine', role: 'Clinical research physician', years: 9, rate: 180, score: 95, tags: ['Identity', 'Work history', 'License'] },
  { id: 'E-0109', field: 'Finance', role: 'Quantitative risk analyst', years: 8, rate: 130, score: 93, tags: ['Identity', 'Work history', 'Email'] },
  { id: 'E-0647', field: 'Academia', role: 'Research methodologist', years: 14, rate: 115, score: 91, tags: ['Identity', 'Work history', 'Email'] },
  { id: 'E-0216', field: 'Law', role: 'Commercial contracts counsel', years: 11, rate: 160, score: 89, tags: ['Identity', 'Work history', 'License'] },
  { id: 'E-0783', field: 'Chemistry', role: 'Analytical chemistry lead', years: 7, rate: 110, score: 86, tags: ['Identity', 'Work history', 'Email'] },
];
export const fieldNames = ['Finance', 'Medicine', 'Chemistry', 'Law', 'Engineering', 'Academia'];

export const submissions = [
  { id: 'S-104', score: 96, name: 'Expert E-0184', excerpt: 'The strongest response explained both the expected outcome and the case where the approach breaks down.' },
  { id: 'S-105', score: 88, name: 'Expert E-0647', excerpt: 'I would start by checking whether it covers the primary question before reviewing the supporting examples.' },
  { id: 'S-106', score: 64, name: 'Expert E-0216', excerpt: 'The first option looked complete at a glance, but I could not validate the reference it cited.', flag: 'An example cited in the transcript could not be verified.' },
];

export function money(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}
export function statusTone(status) {
  if (['Paid', 'Complete', 'Applied', 'Approved', 'Verified'].includes(status)) return 'success';
  if (['In review', 'Processing', 'Recruiting', 'Awaiting review'].includes(status)) return 'warning';
  if (['In progress', 'Interview', 'AI task'].includes(status)) return 'blue';
  if (status === 'Rejected') return 'danger';
  return 'neutral';
}
