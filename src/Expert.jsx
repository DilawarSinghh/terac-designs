import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BadgeCheck, Banknote, CalendarDays, Check, ChevronRight, Clock3, CreditCard, FileCheck2, Search, Wallet } from 'lucide-react';
import { Action, Badge, Empty, ExpertID, Eyebrow, Ring, Skeleton, ThemeToggle, Toast, useReducedMotion, useStored, useToast } from './shared.jsx';
import { money, opportunities, payouts, statusTone } from './data.js';
import ExpertNavigation, { expertTabs } from './ExpertNavigation.jsx';
import './expert.css';

const Chart = lazy(() => import('./Charts.jsx'));
const initialApplicationIds = opportunities.filter(study => {
  try { return Number(localStorage.getItem('terac-demo-application:' + study.id)) > 0; } catch { return false; }
}).map(study => study.id);
const defaults = { notifications: true, researchInvites: true };
const noProfile = null;

function Header({ title, intro, action }) {
  return <div className="dash-heading"><div><Eyebrow>Expert workspace</Eyebrow><h1>{title}</h1><p>{intro}</p></div>{action}</div>;
}
function AnimatedEarnings({ value }) {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(() => reduced ? value : 0);
  useEffect(() => {
    if (reduced) return;
    let frame;
    const start = performance.now();
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 850));
      setCount(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, value]);
  return <strong className="stat-number"><span className="sr-only">{money(value)}</span><span aria-hidden="true">{money(reduced ? value : count)}</span></strong>;
}
function OpportunityCard({ study, applied, onDetails, onApply }) {
  return <article className="panel opportunity">
    <div className="row spread"><Badge tone={statusTone(study.type)}>{study.type}</Badge><strong>{money(study.rate)}/hr</strong></div>
    <div className="opportunity-info">
      <button className="title-button" type="button" onClick={() => onDetails(study)}>{study.title}</button>
      <p>{study.tags}</p>
    </div>
    <div className="row spread opportunity-bottom"><span><Clock3 size={14} /> {study.minutes} min · {money(study.reward)} total</span>
      <Action variant={applied ? 'applied-button' : 'outline'} arrow={false} disabled={applied} onClick={() => onApply(study)} aria-label={applied ? study.title + ' applied' : 'Apply to ' + study.title}>{applied ? <><Check size={15} />Applied</> : 'Apply'}</Action>
    </div>
  </article>;
}
function Overview({ name, fresh, applied, onDetails, onApply }) {
  const grid = useRef();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('workspace-card-arrived');
        observer.unobserve(target);
      }
    }, { threshold: .18 });
    for (const card of grid.current.querySelectorAll('.panel:not(.workspace-card-arrived)')) observer.observe(card);
    return () => observer.disconnect();
  }, [fresh, reduced]);

  return <>
    <div className="workspace-intro">
      <div className="workspace-intro-content">
        <h1>{fresh ? 'Welcome, ' + name + '.' : 'Welcome back, ' + name + '.'}</h1>
        <p>Find paid studies that fit your experience and pick up where you left off.</p>
        <Action to="/expert/opportunities">Browse opportunities</Action>
      </div>
      <div className="workspace-intro-links">
        <Link to="/expert/applications"><FileCheck2 size={17} aria-hidden="true" />Applications<ArrowUpRight size={15} aria-hidden="true" /></Link>
        <Link to="/expert/payouts"><Wallet size={17} aria-hidden="true" />Payouts<ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
    </div>
    <div className="workspace-overview-grid" ref={grid}>
      <section className="workspace-study-section" aria-labelledby="matched-heading">
        <div className="dash-section-heading"><div><h2 id="matched-heading">Matched opportunities</h2><p>Projects that fit your fields and experience.</p></div><Link to="/expert/opportunities">View all <ArrowUpRight size={15} /></Link></div>
        {fresh ? <Empty title="Find your first opportunity" action="Browse opportunities" to="/expert/opportunities">Explore open studies, then apply to one that fits your experience.</Empty> :
          <div className="workspace-study-stack">{opportunities.slice(0, 3).map(study => <OpportunityCard key={study.id} {...{ study, onDetails, onApply }} applied={applied.includes(study.id)} />)}</div>}
      </section>
      <aside className="workspace-overview-aside" aria-label="Earnings and account">
        <div className="dash-section-heading"><h2>Your activity</h2></div>
        {fresh && <article className="panel workspace-setup-card">
          <BadgeCheck size={21} aria-hidden="true" /><h3>Finish setting up</h3>
          <p>Review your profile and see which verification steps are still pending.</p>
          <Link to="/expert/profile">Review your profile <ArrowRight size={15} aria-hidden="true" /></Link>
        </article>}
        <article className="panel workspace-earnings">
          <div className="row spread"><h3>Total earned</h3><Banknote size={19} aria-hidden="true" /></div>
          <AnimatedEarnings value={fresh ? 0 : 1240} />
          {fresh ? <p>Earnings appear after your first completed study.</p> : <Suspense fallback={<Skeleton />}><Chart compact /></Suspense>}
          <div className="workspace-payout">
            <div><h3>Next payout</h3><p>{fresh ? 'None scheduled' : 'Expected Dec 12'}</p></div>
            <div><strong>{fresh ? '$0' : '$320'}</strong>{!fresh && <Badge tone="warning">Processing</Badge>}</div>
          </div>
          <Link to="/expert/payouts">View payouts <ChevronRight size={15} aria-hidden="true" /></Link>
        </article>
        <article className="panel workspace-tier">
          <div className="row spread"><h3>Hours this month</h3><Clock3 size={17} aria-hidden="true" /></div>
          <strong>{fresh ? '0 h' : '12.5 h'}</strong>
          <progress value={fresh ? 0 : 2} max="5" aria-label="Progress toward Tier 2" />
          <p>{fresh ? '5' : '3'} attestations to Tier 2</p>
        </article>
      </aside>
    </div>
  </>;
}

function Opportunities({ applied, onDetails, onApply }) {
  const [query, setQuery] = useState('');
  const [format, setFormat] = useState('');
  const [sort, setSort] = useState('matched');
  const visible = opportunities.filter(study => (!format || study.type === format) &&
    (study.title + ' ' + study.tags + ' ' + study.field).toLowerCase().includes(query.trim().toLowerCase()));
  if (sort === 'rate') visible.sort((a, b) => b.rate - a.rate);
  if (sort === 'duration') visible.sort((a, b) => a.minutes - b.minutes);
  function reset() { setQuery(''); setFormat(''); setSort('matched'); }
  return <><Header title="Open opportunities" intro="Search paid studies and AI projects that fit your expertise." />
    <div className="filters" role="search"><label><Search size={17} /><input placeholder="Search by topic or skill" type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label="Search opportunities" /></label>
      <label><span>Format</span><select aria-label="Format" value={format} onChange={event => setFormat(event.target.value)}><option value="">All formats</option>{['Interview', 'Survey', 'AI task'].map(type => <option key={type}>{type}</option>)}</select></label>
      <label><span>Sort by</span><select aria-label="Sort by" value={sort} onChange={event => setSort(event.target.value)}><option value="matched">Best match</option><option value="rate">Highest rate</option><option value="duration">Shortest duration</option></select></label></div>
    <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'opportunity' : 'opportunities'}</p>
    {visible.length ? <div className="opportunities-grid">{visible.map(study => <OpportunityCard key={study.id} {...{ study, onDetails, onApply }} applied={applied.includes(study.id)} />)}</div> :
      <Empty title="No matching projects" action="Clear filters" onAction={reset}>Try a different term or remove a format filter.</Empty>}
  </>;
}

function Applications({ applied, fresh }) {
  const history = fresh ? [] : [{ id: 'application-demo', title: 'Research workflows in SaaS teams', type: 'Interview', reward: 85, status: 'In review' }];
  const entries = [...applied].reverse().map(id => opportunities.find(study => study.id === id)).filter(Boolean).map(study => ({ ...study, status: 'Applied' })).concat(history);
  return <><Header title="Applications" intro="See where each project stands after you apply." action={<Action to="/expert/opportunities">Find a study</Action>} />
    {entries.length ? <div className="panel record-list">{entries.map(item => <div key={item.id}><div><h2>{item.title}</h2><p>{item.type} · {money(item.reward)} total</p></div><Badge tone={statusTone(item.status)}>{item.status}</Badge></div>)}</div> :
      <Empty title="No applications yet" action="Browse opportunities" to="/expert/opportunities">When you apply to a study, you’ll see its status here.</Empty>}
  </>;
}

function Payouts({ fresh }) {
  return <><Header title="Payouts" intro="Review your earnings, payment method, and payout status." />
    {fresh ? <Empty title="No payouts yet" action="Browse opportunities" to="/expert/opportunities">Complete a paid study and your payout will appear here.</Empty> :
      <><div className="dash-split"><article className="panel"><h2>Monthly earnings</h2><Suspense fallback={<Skeleton />}><Chart variant="bar" /></Suspense></article>
        <article className="panel payment-card"><CreditCard size={24} /><h2>Payment method</h2><p>Bank transfer</p><strong>Account ending in 4821</strong><Badge tone="success">Verified</Badge></article></div>
      <div className="dash-section-heading"><h2>Payout history</h2></div><div className="panel table-wrap"><table><thead><tr><th scope="col">Project</th><th scope="col">Expected or paid</th><th scope="col">Amount</th><th scope="col">Status</th></tr></thead>
      <tbody>{payouts.map(item => <tr key={item.id}><th scope="row">{item.study}<small>{item.id}</small></th><td>{item.date}</td><td>{money(item.amount)}</td><td><Badge tone={statusTone(item.status)}>{item.status}</Badge></td></tr>)}</tbody></table></div></>}
  </>;
}

function Profile({ profile }) {
  const [flipped, setFlipped] = useState(false);
  const skills = profile?.fields?.length ? profile.fields : ['Product design', 'Technical research', 'AI evaluation'];
  const checks = [['Identity', true], ['Professional history', !profile], ['Email address', true], ['Device check', !profile]];
  const progress = checks.filter(([, done]) => done).length * 25;
  return <><Header title="Profile and attestations" intro="See what teams can learn from your expert profile." />
    <div className="dash-split"><article className="panel"><h2>Expert ID</h2><div className={'flip-card ' + (flipped ? 'flipped' : '')}>
        <ExpertID name={profile?.name} field={profile?.fields?.join(' · ') || undefined} years={profile ? 0 : undefined} studies={profile ? 0 : undefined} rate={profile ? 70 : undefined} flipped={flipped} />
        <button type="button" onClick={() => setFlipped(!flipped)} aria-pressed={flipped} aria-label="Flip expert ID card" />
      </div><p className="muted">Select the card to see its {flipped ? 'front' : 'verification record'}.</p></article>
      <article className="panel"><div className="row spread"><h2>Verification</h2><Ring value={progress} label={progress + ' percent verified'} /></div><ul className="verification-list">{checks.map(([label, done]) => <li key={label}>{done ? <BadgeCheck size={18} /> : <Clock3 size={18} />}<span>{label}</span><Badge tone={done ? 'success' : 'warning'}>{done ? 'Verified' : 'Pending'}</Badge></li>)}</ul></article></div>
      <div className="dash-section-heading"><h2>Skills and attestations</h2></div><div className="panel"><div className="field-list">{skills.map(skill => <Badge key={skill} tone="blue">{skill}</Badge>)}</div><p className="muted">{profile ? 'Completed attestations will appear here.' : '2 of 5 attestations complete. Add 3 more to reach Tier 2.'}</p></div>
  </>;
}

function Preferences({ showNotice }) {
  const [prefs, setPrefs] = useStored('terac.preferences', defaults);
  return <><Header title="Settings" intro="Manage your appearance and expert workspace preferences." />
    <div className="panel settings-panel"><div><div><h2>Appearance</h2><p>Choose light or dark mode for all Terac pages.</p></div><ThemeToggle /></div>
      {[['notifications', 'Application updates', 'Show updates when an application changes status.'], ['researchInvites', 'Study invitations', 'Allow relevant research teams to send invitations.']].map(([key, title, text]) =>
        <label key={key}><span><strong>{title}</strong><small>{text}</small></span><input type="checkbox" checked={prefs[key]} onChange={event => { setPrefs({ ...prefs, [key]: event.target.checked }); showNotice('Preference saved.'); }} /></label>)}</div></>;
}

export default function Expert() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const page = pathname.replace(/^\/expert\/?/, '').replace(/\/$/, '');
  const [applied, setApplied] = useStored('terac.expert.applications', initialApplicationIds);
  const [profile] = useStored('terac.expert.profile', noProfile);
  const [localStudy, setLocalStudy] = useState(null);
  const studyId = page === 'opportunities' ? params.get('study') : null;
  const selected = studyId ? opportunities.find(study => study.id === studyId) : localStudy;
  function closeStudy() {
    setLocalStudy(null);
    if (studyId) {
      const next = new URLSearchParams(params);
      next.delete('study');
      setParams(next, { replace: true });
    }
  }
  const [notice, showNotice] = useToast();
  const modal = useRef();
  const fresh = !!profile || params.get('new') === '1';
  useEffect(() => {
    const label = expertTabs.find(tab => tab.path.slice(1) === page)?.label ?? 'Overview';
    document.title = label + ' — Terac expert workspace';
  }, [page]);
  useEffect(() => {
    if (selected && !modal.current.open) modal.current.showModal();
    if (!selected && modal.current.open) modal.current.close();
  }, [selected]);

  function apply(study) {
    if (applied.includes(study.id)) return;
    setApplied(current => current.includes(study.id) ? current : [...current, study.id]);
    showNotice('Application saved. Track it under Applications.');
  }

  const views = {
    opportunities: <Opportunities applied={applied} onDetails={setLocalStudy} onApply={apply} />,
    applications: <Applications applied={applied} fresh={fresh} />,
    payouts: <Payouts fresh={fresh} />,
    profile: <Profile profile={profile} />,
    settings: <Preferences showNotice={showNotice} />,
  };
  return <>
    <ExpertNavigation page={page} name={profile?.name || 'Alex Patel'}>
      {Object.hasOwn(views, page) ? views[page] : <Overview name={profile?.name?.split(' ')[0] || 'Alex'} {...{ fresh, applied }} onDetails={setLocalStudy} onApply={apply} />}
    </ExpertNavigation>
    <dialog className="expert-study-dialog" ref={modal} onClose={closeStudy} aria-labelledby="opportunity-modal-title">
      {selected && <div className="dialog-content"><form method="dialog"><button className="icon-button close-button" aria-label="Close study details">×</button></form>
        <Badge tone={statusTone(selected.type)}>{selected.type}</Badge><h2 id="opportunity-modal-title">{selected.title}</h2><p>{selected.detail}</p>
        <div className="row modal-meta"><span><Clock3 size={16} />{selected.minutes} min</span><span><CalendarDays size={16} />Remote</span><span>{money(selected.reward)} total</span></div>
        <h3>Who can apply</h3><p>{selected.eligibility}</p>
        <Action onClick={() => apply(selected)} disabled={applied.includes(selected.id)}>{applied.includes(selected.id) ? 'Applied' : 'Apply'}</Action>
      </div>}
    </dialog>
    <div className="expert-toast"><Toast message={notice} /></div>
  </>;
}
