import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BadgeCheck, ClipboardCheck, FileText, Flag, GripVertical, Plus, Search, Users } from 'lucide-react';
import { Action, Badge, Brand, Empty, Eyebrow, Ring, Skeleton, ThemeToggle, Toast, useStored, useToast } from './shared.jsx';
import { fieldNames, initialStudies, money, profiles, statusTone, studyStatuses, submissions } from './data.js';

const Chart = lazy(() => import('./Charts.jsx'));
const tabs = [['Studies', '/researcher'], ['Find experts', '/researcher/experts'], ['Billing', '/researcher/billing'], ['Team', '/researcher/team']];
const emptyDecisions = {};
const initialTeam = [{ email: 'sarah@northstar.example', name: 'Sarah Chen', role: 'Admin' }, { email: 'daniel@northstar.example', name: 'Daniel Jones', role: 'Researcher' }];

function Heading({ title, children, action }) {
  return <div className="dash-heading researcher-heading"><div><Eyebrow>Researcher workspace</Eyebrow><h1>{title}</h1><p>{children}</p></div>{action}</div>;
}

function Studies({ studies, onMove }) {
  const [dragOver, setDragOver] = useState('');
  return <><Heading title="Your studies" action={<Action to="/researcher/setup"><Plus size={17} /> New study</Action>}>See recruiting progress and review completed research.</Heading>
    <div className="board" aria-label="Studies board">
      {studyStatuses.map(status => {
        const entries = studies.filter(study => study.status === status);
        return <section className={'board-column ' + (dragOver === status ? 'drag-over' : '')} key={status}
          onDragOver={event => { if (!event.dataTransfer.types.includes('application/x-terac-study')) return; event.preventDefault(); setDragOver(status); }}
          onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget)) setDragOver(''); }}
          onDrop={event => { event.preventDefault(); setDragOver(''); onMove(event.dataTransfer.getData('application/x-terac-study'), status); }}>
          <div className="row spread board-label"><h2>{status}</h2><span>{entries.length}</span></div>
          {entries.length === 0 && <p className="board-empty">No studies in this stage.</p>}
          {entries.map(study => <article className="board-card" key={study.id} draggable
            onDragStart={event => { event.dataTransfer.setData('application/x-terac-study', study.id); event.dataTransfer.effectAllowed = 'move'; }}
            onDragEnd={() => setDragOver('')}>
            <div className="row spread"><Badge tone={statusTone(status)}>{study.field}</Badge><GripVertical size={16} aria-hidden="true" /></div>
            <Link to={'/researcher/results/' + study.id}>{study.title} <ArrowUpRight size={14} /></Link>
            <p>{study.count} of {study.target} experts</p><progress value={study.count} max={study.target} aria-label="Expert recruitment progress" />
            <label>Move to <select aria-label={'Move ' + study.title + ' to'} value={status} onChange={event => onMove(study.id, event.target.value)}>{studyStatuses.map(option => <option key={option}>{option}</option>)}</select></label>
          </article>)}
        </section>;
      })}
    </div>
  </>;
}

const wizardSteps = ['Describe your study', 'Set screening criteria', 'Review and launch'];
const initialDraft = { title: '', field: 'Engineering', screening: '', count: 8, minutes: 45, rate: 120 };
function Setup({ onLaunch }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(initialDraft);
  const quote = Number(draft.count) * Number(draft.minutes) / 60 * Number(draft.rate);
  const update = key => event => setDraft(previous => ({ ...previous, [key]: event.target.value }));
  function advance(event) {
    event.preventDefault();
    if (step === 0 && !draft.title.trim()) return;
    if (step === 1 && !draft.screening.trim()) return;
    if (step < 2) setStep(step + 1);
    else onLaunch(draft);
  }
  return <><Link className="back-link" to="/researcher"><ArrowLeft size={16} /> Your studies</Link><Heading title="Set up a study">Describe who you want to reach and see the estimated cost as you go.</Heading>
    <ol className="stepper">{wizardSteps.map((title, index) => <li key={title} aria-current={step === index ? 'step' : undefined} className={index <= step ? 'step-current' : ''}><span>{index + 1}</span>{title}</li>)}</ol>
    <div className="dash-split wizard-layout"><form className="panel wizard-form" onSubmit={advance}>
      <h2>{wizardSteps[step]}</h2>
      {step === 0 && <><label>Study name<input required maxLength={100} pattern=".*\S.*" value={draft.title} onChange={update('title')} placeholder="e.g. Developer workflow interviews" /></label>
        <label>Expert field<select value={draft.field} onChange={update('field')}>{fieldNames.map(field => <option key={field}>{field}</option>)}</select></label></>}
      {step === 1 && <><label>Who qualifies?<textarea required maxLength={350} value={draft.screening} onChange={update('screening')} placeholder="Describe the experience and skills you need." /></label>
        <div className="form-grid"><label>Experts needed<input required type="number" min="1" max="99" value={draft.count} onChange={update('count')} /></label>
        <label>Minutes per session<input required type="number" min="10" max="180" value={draft.minutes} onChange={update('minutes')} /></label>
        <label>Hourly rate ($)<input required type="number" min="70" max="200" value={draft.rate} onChange={update('rate')} /></label></div></>}
      {step === 2 && <dl className="quote-summary"><div><dt>Study</dt><dd>{draft.title.trim()}</dd></div><div><dt>Field</dt><dd>{draft.field}</dd></div><div><dt>Screening</dt><dd>{draft.screening.trim()}</dd></div></dl>}
      <div className="row form-actions">{step > 0 && <Action variant="outline" arrow={false} onClick={() => setStep(step - 1)}>Back</Action>}<Action type="submit">{step === 2 ? 'Launch study' : 'Continue'}</Action></div>
    </form><aside className="panel quote-panel"><Eyebrow>Live estimate</Eyebrow><strong>{money(quote)}</strong><p>{draft.count || 0} experts × {draft.minutes || 0} minutes at {money(Number(draft.rate))}/hr.</p><small>Demo estimate for approved submissions.</small></aside></div>
  </>;
}

function FindExperts() {
  const [query, setQuery] = useState('');
  const [field, setField] = useState('');
  const results = profiles.filter(profile => (!field || profile.field === field) && (profile.role + ' ' + profile.id + ' ' + profile.field).toLowerCase().includes(query.trim().toLowerCase()));
  return <><Heading title="Find verified experts">Search anonymized profiles by specialty and compare relevant experience.</Heading>
    <div className="filters research-filters" role="search"><label><Search size={17} /><input aria-label="Search experts" type="search" placeholder="Search role, field, or expert ID" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label><span>Field</span><select aria-label="Filter by field" value={field} onChange={event => setField(event.target.value)}><option value="">All fields</option>{fieldNames.map(item => <option key={item}>{item}</option>)}</select></label></div>
    <p className="result-count" role="status">{results.length} {results.length === 1 ? 'expert' : 'experts'}</p>
    {results.length ? <div className="profiles-grid">{results.map(profile => <article className="panel anonymous-profile" key={profile.id}><div className="row spread"><Badge tone="blue">{profile.field}</Badge><Ring value={profile.score} label={profile.score + ' percent match'} /></div><span className="profile-id">{profile.id}</span><h2>{profile.role}</h2><p>{profile.years} years of experience · {money(profile.rate)}/hr</p><div className="row profile-tags">{profile.tags.map(tag => <Badge key={tag} tone="success"><BadgeCheck size={13} />{tag}</Badge>)}</div></article>)}</div> :
      <Empty title="No experts found" action="Clear filters" onAction={() => { setField(''); setQuery(''); }}>Try a wider search or choose a different field.</Empty>}
  </>;
}

function Results({ studies, decisions, onDecision }) {
  const { id } = useParams();
  const study = studies.find(item => item.id === id);
  if (!study) return <Empty title="Study not found" action="Back to studies" to="/researcher">Check the study link or choose one from your board.</Empty>;
  const rows = study.count > 0 && ['In progress', 'Complete'].includes(study.status) ? submissions.slice(0, Math.min(study.count, submissions.length)) : [];
  const flags = rows.filter(row => row.flag);
  return <><Link className="back-link" to="/researcher"><ArrowLeft size={16} /> Your studies</Link><Heading title={study.title}>Review submission quality, transcripts, and moderator flags.</Heading>
    {rows.length === 0 ? <Empty title="No submissions to review" action="Back to studies" to="/researcher">Submissions appear here once experts have completed their work.</Empty> :
      <div className="results-layout"><div className="submission-list">{rows.map(row => {
        const status = decisions[study.id + ':' + row.id] ?? 'Awaiting review';
        return <article className="panel submission" key={row.id}><div className="row spread"><div><Badge tone={statusTone(status)}>{status}</Badge><h2>{row.name}</h2></div><Ring value={row.score} label={row.score + ' percent submission quality'} /></div>
          <details><summary>Transcript preview</summary><p>“{row.excerpt}”</p></details>
          {status === 'Awaiting review' && <div className="row form-actions"><Action arrow={false} onClick={() => onDecision(study.id, row.id, 'Approved')}>Approve</Action><Action variant="outline" arrow={false} onClick={() => onDecision(study.id, row.id, 'Rejected')}>Reject (no charge)</Action></div>}</article>;
      })}</div>
      <aside className="panel moderator-panel"><Flag size={22} /><h2>AI moderator flags</h2>{flags.length ? flags.map(row => <div key={row.id}><Badge tone="warning">{row.id} · Needs review</Badge><p>{row.flag}</p></div>) : <p>No flags on these submissions.</p>}<small>Review the transcript before making a decision.</small></aside></div>}
  </>;
}

const invoices = [{ id: 'INV-1024', month: 'December 2026', amount: 1240, status: 'Processing' }, { id: 'INV-1017', month: 'November 2026', amount: 760, status: 'Paid' }, { id: 'INV-1003', month: 'October 2026', amount: 920, status: 'Paid' }];
function downloadInvoice(item) {
  const blob = new Blob(['Invoice,Period,Amount (USD),Status\n' + [item.id, item.month, item.amount, item.status].join(',') + '\n'], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = item.id + '.csv'; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 200);
}
function Billing() {
  return <><Heading title="Billing">Track your research spend and download invoices.</Heading>
    <div className="dash-split"><article className="panel"><h2>Monthly spend</h2><Suspense fallback={<Skeleton />}><Chart metric="spend" variant="bar" /></Suspense></article>
      <aside className="panel payment-card"><ClipboardCheck size={25} /><h2>Submissions that fail review don’t bill</h2><p>Review each submission before approving the charge.</p></aside></div>
    <div className="dash-section-heading"><h2>Invoices</h2></div><div className="panel table-wrap"><table><thead><tr><th scope="col">Invoice</th><th scope="col">Period</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Download</span></th></tr></thead>
      <tbody>{invoices.map(item => <tr key={item.id}><th scope="row">{item.id}</th><td>{item.month}</td><td>{money(item.amount)}</td><td><Badge tone={statusTone(item.status)}>{item.status}</Badge></td><td><Action variant="outline" arrow={false} aria-label={'Download ' + item.id} onClick={() => downloadInvoice(item)}>Download</Action></td></tr>)}</tbody></table></div>
  </>;
}
function Team({ showNotice }) {
  const [team, setTeam] = useStored('terac.researcher.team', initialTeam);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  function invite(event) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (team.some(member => member.email === address)) { setError('This address is already on your team. Use a different email.'); return; }
    setTeam([...team, { email: address, role: 'Invited' }]);
    setEmail(''); setError(''); showNotice('Invitation saved to this demo workspace.');
  }
  return <><Heading title="Team">See who has access to this workspace.</Heading>
    <div className="dash-split"><div className="panel record-list">{team.map(item => <div key={item.email}><div><h2>{item.name || item.email}</h2>{item.name && <p>{item.email}</p>}</div><Badge tone={item.role === 'Invited' ? 'warning' : 'blue'}>{item.role}</Badge></div>)}</div>
      <form className="panel wizard-form" onSubmit={invite}><Users size={22} /><h2>Invite a teammate</h2><label>Email address<input type="email" required value={email} onChange={event => { setEmail(event.target.value); setError(''); }} placeholder="name@example.com" aria-describedby={error ? 'invite-error' : undefined} /></label>
        {error && <p className="form-error" role="alert" id="invite-error">{error}</p>}<Action type="submit">Save demo invitation</Action></form></div>
  </>;
}

export default function Researcher() {
  const navigate = useNavigate();
  const [studies, setStudies] = useStored('terac.researcher.studies', initialStudies);
  const [decisions, setDecisions] = useStored('terac.researcher.decisions', emptyDecisions);
  const [notice, showNotice] = useToast();
  useEffect(() => { document.title = 'Researcher workspace — Terac'; }, []);
  function move(id, status) {
    const study = studies.find(item => item.id === id);
    if (!study || study.status === status || !studyStatuses.includes(status)) return;
    setStudies(current => current.map(item => item.id === id ? { ...item, status } : item));
    showNotice('Study moved to ' + status.toLowerCase() + '.');
  }
  function launch(draft) {
    const entry = { ...draft, id: crypto.randomUUID(), title: draft.title.trim(), count: 0, target: Number(draft.count), status: 'Recruiting' };
    setStudies(current => [...current, entry]);
    navigate('/researcher');
    showNotice('Study launched in your demo workspace.');
  }
  function decide(studyId, submissionId, result) {
    setDecisions(current => ({ ...current, [studyId + ':' + submissionId]: result }));
    showNotice(result === 'Approved' ? 'Submission approved.' : 'Submission rejected. No charge.');
  }
  return <div className="researcher-shell">
    <header className="researcher-header"><div className="wrap"><div className="researcher-top"><Brand /><span>Researcher workspace</span></div>
      <nav aria-label="Researcher navigation">{tabs.map(([name, path]) => <NavLink end={path !== '/researcher'} to={path} key={name}>{name}</NavLink>)}</nav>
      <div className="researcher-account"><Badge>Demo workspace</Badge><ThemeToggle /></div></div></header>
    <main className="wrap researcher-content" id="main"><ResearcherRoutes {...{ studies, move, launch, decisions, decide, showNotice }} /></main>
    <Toast message={notice} />
  </div>;
}

function ResearcherRoutes({ studies, move, launch, decisions, decide, showNotice }) {
  return <Routes>
    <Route index element={<Studies studies={studies} onMove={move} />} />
    <Route path="setup" element={<Setup onLaunch={launch} />} />
    <Route path="experts" element={<FindExperts />} />
    <Route path="results/:id" element={<Results {...{ studies, decisions }} onDecision={decide} />} />
    <Route path="billing" element={<Billing />} />
    <Route path="team" element={<Team showNotice={showNotice} />} />
    <Route path="*" element={<Navigate replace to="/researcher" />} />
  </Routes>;
}
