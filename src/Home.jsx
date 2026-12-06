import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, Check, CircleDollarSign, Fingerprint, Globe2, Mail, ScanLine, ShieldCheck, Smartphone, UsersRound } from 'lucide-react';
import { Action, Brand, ExpertID, Eyebrow, SectionTitle, ThemeToggle, useReducedMotion } from './shared.jsx';
import ParticleFallback from './ParticleFallback.jsx';

const ParticleScene = lazy(() => import('./ParticleScene.jsx'));
const fields = [
  { name: 'Finance', rate: '$100–$180/hr', task: 'Review a risk model and explain your reasoning.' },
  { name: 'Medicine', rate: '$120–$200/hr', task: 'Evaluate the clarity and accuracy of a clinical summary.' },
  { name: 'Chemistry', rate: '$90–$160/hr', task: 'Review how an AI assistant explains a lab technique.' },
  { name: 'Law', rate: '$110–$200/hr', task: 'Compare contract clauses and flag meaningful differences.' },
  { name: 'Engineering', rate: '$90–$170/hr', task: 'Assess code suggestions for reliability and maintainability.' },
  { name: 'Academia', rate: '$70–$140/hr', task: 'Review how well an AI answer represents a research paper.' },
];
const checks = [[Fingerprint, 'Government ID'], [BriefcaseBusiness, 'LinkedIn profile'], [Mail, 'Email address'], [Smartphone, 'Device check']];
const metrics = [[160, 'K+', 'Experts'], [400, '+', 'Open opportunities'], [115, '+', 'Countries'], [100, '%', 'ID verified']];
const steps = [
  ['Apply', 'Tell us what you do and where you’ve built experience.'],
  ['Get verified', 'Confirm your identity and share your professional background.'],
  ['Get matched', 'Review projects that fit your skills, schedule, and rates.'],
  ['Get paid', 'Complete the work and track your payout in one place.'],
];
const stories = [
  { name: 'Dr. Maya R.', field: 'Clinical research', earned: '$1,240', quote: 'I can contribute my clinical experience between shifts. The brief and the pay are clear before I commit.' },
  { name: 'Jordan W.', field: 'Financial analysis', earned: '$860', quote: 'The projects put me back in the details I love, with teams that care how I reached the answer.' },
  { name: 'Hana L.', field: 'Software engineering', earned: '$1,460', quote: 'I get to weigh in on real engineering questions and see exactly where each project stands.' },
];
const verification = [
  ['Identity checks', 'We check that a government-issued ID belongs to the person creating the profile.'],
  ['Fraud detection', 'We look for duplicate accounts and unusual activity before work is assigned.'],
  ['Payout review', 'We review completed work and payout details before releasing payment.'],
  ['Data protection', 'Researchers see only the profile information they need to evaluate a match.'],
];

function supportsWebGL() {
  try { return !!window.WebGL2RenderingContext && !!document.createElement('canvas').getContext('webgl2'); }
  catch { return false; }
}

function HomeNav() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const check = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > 240 && y > last);
      last = y;
    };
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);
  return <header className={'home-nav ' + (hidden ? 'nav-hidden' : '')}>
    <div className="wrap nav-row">
      <Brand />
      <nav aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#fields">Fields</a><Link to="/expert">For experts</Link></nav>
      <div className="nav-actions"><ThemeToggle /><Action to="/researcher" variant="outline">Hire experts</Action></div>
    </div>
  </header>;
}

function Count({ target, suffix, active }) {
  const reduced = useReducedMotion();
  const [number, setNumber] = useState(target);
  useEffect(() => {
    if (!active || reduced) return;
    const start = performance.now();
    let frame;
    function tick(now) {
      const time = Math.min(1, (now - start) / 780);
      setNumber(Math.round(target * (1 - (1 - time) ** 3)));
      if (time < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, reduced, target]);
  return <strong><span className="sr-only">{target}{suffix}</span><span aria-hidden="true">{number}{suffix}</span></strong>;
}

function MiniWorkspace({ researcher = false }) {
  return <div className={'mini-workspace ' + (researcher ? 'mini-researcher' : '')} aria-hidden="true">
    <div className="mini-top"><Brand linked={false} /><span /><span /></div>
    <div className="mini-body">
      <div className="mini-menu"><i /><i /><i /></div>
      <div className="mini-content"><span>{researcher ? 'Studies' : 'Expert overview'}</span><strong>{researcher ? 'Your studies' : 'Welcome back, Alex.'}</strong>
        <div className="mini-panels">{researcher ? <><i>Draft</i><i>Recruiting</i><i>In progress</i></> : <><i>Total earned <b>$1,240</b></i><i>Next payout <b>$320</b></i></>}</div>
        <div className="mini-chart">{[24, 36, 31, 47, 39, 55, 62, 53, 73, 85].map((height, idx) => <i key={idx} style={{ height: height + '%' }} />)}</div>
      </div>
    </div>
  </div>;
}

export default function Home() {
  const reduced = useReducedMotion();
  const [compact, setCompact] = useState(() => innerWidth < 760);
  const [phase, setPhase] = useState(0);
  const [field, setField] = useState(0);
  const [checked, setChecked] = useState(4);
  const [ready, setReady] = useState(false);
  const [loader, setLoader] = useState(() => {
    try { return !sessionStorage.getItem('terac.visited'); } catch { return true; }
  });
  const [webgl, setWebgl] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const journey = useRef();
  const artwork = useRef();
  const timeline = useRef();
  const progress = useRef({ from: 0, to: 0, mix: 0 });
  const phaseRef = useRef(0);
  const fieldRef = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const cursor = useRef();
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    document.title = 'Terac — Your expertise, verified.';
    const media = matchMedia('(max-width: 759px)');
    const resize = () => setCompact(media.matches);
    media.addEventListener('change', resize);
    const frame = requestAnimationFrame(() => setWebgl(!reduced && supportsWebGL()));
    return () => { media.removeEventListener('change', resize); cancelAnimationFrame(frame); };
  }, [reduced]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(artwork.current);
    const section = document.getElementById(window.location.hash.slice(1));
    if (section) section.scrollIntoView();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoader(false);
      try { sessionStorage.setItem('terac.visited', 'yes'); } catch { /* The loader can replay on refresh. */ }
    }, reduced ? 0 : 730);
    return () => clearTimeout(timer);
  }, [reduced]);
  useEffect(() => {
    if (reduced) return;
    let canceled = false;
    let cleanup;
    // One ScrollTrigger timeline controls all chapters. Blend shapes near chapter transitions
    // and hold the current shape while the reader works through the chapter copy.
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (canceled) return;
      gsap.registerPlugin(ScrollTrigger);
      const chapters = [...journey.current.querySelectorAll('[data-chapter]')];
      const scene = ScrollTrigger.create({
        trigger: journey.current,
        start: 'top top',
        end: 'bottom top',
        onUpdate: () => {
          const target = innerHeight * .46;
          const offsets = chapters.map(node => node.getBoundingClientRect().top);
          const active = Math.max(0, offsets.findLastIndex(offset => offset <= target));
          const next = offsets[active + 1] ?? Infinity;
          const blend = Math.max(0, Math.min(1, (target + 100 - next) / 100));
          const networkTravel = active === 2 ? Math.max(0, Math.min(1, (target - offsets[2] - 180) / 190)) : 0;
          const values = [0, 1, networkTravel >= 1 ? 3 : 2, 5 + fieldRef.current, 4];
          progress.current = active === 2 && networkTravel > 0 && blend === 0
            ? { from: 2, to: 3, mix: networkTravel }
            : { from: values[active], to: values[active + 1] ?? values[active], mix: blend };
          if (phaseRef.current !== active) { phaseRef.current = active; setPhase(active); }
          if (active === 1) setChecked(Math.max(1, Math.min(4, Math.ceil((target - offsets[1]) / 70))));
        },
      });
      const track = ScrollTrigger.create({
        trigger: timeline.current, start: 'top 72%', end: 'bottom 58%',
        onUpdate: ({ progress: fraction }) => timeline.current.style.setProperty('--timeline-progress', fraction),
      });
      cleanup = () => { scene.kill(); track.kill(); };
    }).catch(() => { /* The readable chapters and static artwork remain available. */ });
    return () => { canceled = true; cleanup?.(); };
  }, [reduced]);
  useEffect(() => {
    if (reduced || compact || !matchMedia('(pointer: fine)').matches) return;
    const marker = cursor.current;
    let interactive;
    let preview;
    const reset = (element, ...properties) => properties.forEach(property => element?.style.removeProperty(property));
    const move = event => {
      pointer.current = { x: (event.clientX / innerWidth - .5) * 2, y: (event.clientY / innerHeight - .5) * 2 };
      marker.hidden = false;
      marker.style.transform = 'translate(' + event.clientX + 'px,' + event.clientY + 'px)';
      const target = event.target instanceof Element ? event.target : null;
      marker.classList.toggle('cursor-active', !!target?.closest('a,button,input'));
      const nextButton = target?.closest('.button');
      const nextPreview = target?.closest('.preview-link');
      if (interactive !== nextButton) reset(interactive, '--magnet-x', '--magnet-y');
      if (preview !== nextPreview) reset(preview, '--tilt-x', '--tilt-y');
      interactive = nextButton;
      preview = nextPreview;
      if (interactive) {
        const rect = interactive.getBoundingClientRect();
        interactive.style.setProperty('--magnet-x', ((event.clientX - rect.left - rect.width / 2) * .07) + 'px');
        interactive.style.setProperty('--magnet-y', ((event.clientY - rect.top - rect.height / 2) * .13) + 'px');
      }
      if (preview) {
        const rect = preview.getBoundingClientRect();
        preview.style.setProperty('--tilt-x', ((.5 - (event.clientY - rect.top) / rect.height) * 12) + 'deg');
        preview.style.setProperty('--tilt-y', (((event.clientX - rect.left) / rect.width - .5) * 12) + 'deg');
      }
    };
    const hide = () => {
      marker.hidden = true;
      reset(interactive, '--magnet-x', '--magnet-y');
      reset(preview, '--tilt-x', '--tilt-y');
    };
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', hide);
    return () => { removeEventListener('pointermove', move); document.removeEventListener('pointerleave', hide); hide(); };
  }, [reduced, compact]);
  function chooseField(index) {
    setField(index);
    fieldRef.current = index;
    progress.current = { from: 5 + index, to: 5 + index, mix: 0 };
  }
  const shape = [0, 1, 2, (5 + field), 4][phase];
  const immersive = !reduced && !compact;
  const labels = ['Expert profile', 'Identity verified', 'Expert network', 'Field match', 'Payout ready'];

  return <>
    {loader && <div className="loader" aria-hidden="true"><Brand linked={false} /><span /></div>}
    <div ref={cursor} className="custom-cursor" aria-hidden="true" hidden />
    <HomeNav />
    <main id="main">
      <div className="wrap story-scene" ref={journey}>
        <div className="story-copy">
          <section className="hero-copy" data-chapter><Eyebrow>The expert network for AI & research</Eyebrow>
            <h1>Your expertise,<br /><em>verified.</em></h1>
            <p>Join 160,000+ experts earning $70–$200/hr on research and AI projects.</p>
            <div className="cta-row"><Action to="/join">Claim your profile</Action><Action to="/researcher" variant="outline">Hire experts</Action></div>
            <a className="scroll-link" href="#verification"><ArrowDown size={15} /> Scroll to explore</a>
          </section>
          <section className="chapter chapter-verify" id="verification" data-chapter>
            <SectionTitle label="Verified" title="Start with proof.">Show teams who you are and what you know with a verified expert profile.</SectionTitle>
            <div className="chapter-art"><ParticleFallback shape={1} /></div>
            <ExpertID />
            <ul className="check-list">{checks.map(([Icon, text], index) => <li key={text} className={phase !== 1 || checked > index ? 'check-complete' : ''}><Icon size={18} /><span>{text}</span><Check size={17} className="check-tick" aria-hidden="true" /></li>)}</ul>
          </section>
          <section className="chapter chapter-network" data-chapter>
            <SectionTitle label="The expert network" title="Expertise is everywhere.">Get matched with teams looking for skills like yours across countries and time zones.</SectionTitle>
            <div className="chapter-art"><ParticleFallback shape={2} /></div>
            <div className="metric-grid">{metrics.map(([target, suffix, label]) => <div key={label}><Count target={target} suffix={suffix} active={phase === 2} /><p>{label}</p></div>)}</div>
          </section>
          <section className="chapter chapter-fields" id="fields" data-chapter>
            <SectionTitle label="Matched" title="Work in your field.">See the kind of expertise teams look for and what a typical project might pay.</SectionTitle>
            <div className="chapter-art"><ParticleFallback shape={(5 + field)} /></div>
            <div className="field-list" role="group" aria-label="Choose a field">{fields.map((item, index) => <button key={item.name} className="chip" type="button" aria-pressed={field === index} onClick={() => chooseField(index)}>{item.name}</button>)}</div>
            <div className="field-detail" aria-live="polite"><strong>{fields[field].rate}</strong><p>{fields[field].task}</p></div>
          </section>
          <section className="chapter chapter-paid" id="how-it-works" data-chapter>
            <SectionTitle label="Paid" title="From profile to payout.">Four steps from telling us what you do to getting paid for it.</SectionTitle>
            <div className="chapter-art"><ParticleFallback shape={4} /></div>
            <ol className="timeline" ref={timeline} style={reduced ? { '--timeline-progress': 1 } : undefined}>
              {steps.map(([title, copy], i) => <li key={title}><span>{i + 1}</span><div><h3>{title}</h3><p>{copy}</p></div></li>)}
            </ol>
          </section>
        </div>
        <div className="visual-rail">
          <figure className="visual" ref={artwork}>
            <div className="visual-grid" aria-hidden="true" /><div className="visual-corner one" /><div className="visual-corner two" /><div className="visual-corner three" /><div className="visual-corner four" />
            <span className="visual-coordinate top" aria-hidden="true"><ScanLine size={16} /> TERAC NETWORK</span>
            <div className={'visual-canvas ' + (webgl && ready && immersive ? 'scene-ready' : '')}>
              {(!webgl || !ready) && <ParticleFallback shape={immersive ? shape : 0} />}
              {webgl && (immersive || compact) && <Suspense fallback={null}><ParticleScene progress={compact ? compactProgress : progress} onReady={onReady} pointer={pointer} compact={compact} active={onScreen} /></Suspense>}
            </div>
            <figcaption><span><i />{immersive ? labels[phase] : labels[0]}</span><span aria-hidden="true">0{immersive ? phase + 1 : 1} / 05</span></figcaption>
          </figure>
        </div>
      </div>

      <section className="audience section-pad" id="workspaces">
        <div className="wrap"><SectionTitle label="Find your workspace" title="Two ways to use Terac.">Whether you share expertise or need to find it, start here.</SectionTitle>
          <div className="audience-grid">
            <Link className="audience-card" to="/expert"><UsersRound size={26} /><div><h3>I’m an expert</h3><p>Find projects, manage applications, and track your earnings.</p></div><ArrowUpRight size={22} /></Link>
            <Link className="audience-card" to="/researcher"><BriefcaseBusiness size={26} /><div><h3>I’m a researcher</h3><p>Find verified experts and manage your studies.</p></div><ArrowUpRight size={22} /></Link>
          </div>
          <div className="preview-grid">
            <div className="preview-link"><MiniWorkspace /><Link to="/expert" className="preview-overlay" aria-label="Open expert dashboard" /></div>
            <div className="preview-link"><MiniWorkspace researcher /><Link to="/researcher" className="preview-overlay" aria-label="Open researcher dashboard" /></div>
          </div>
        </div>
      </section>
      <section className="wrap section-pad stories"><SectionTitle label="Expert stories" title="What the work feels like.">Illustrative profiles from three fields.</SectionTitle>
        <div className="story-grid">{stories.map((story, index) => <figure className="story-card" key={story.name}>
          <img src={'/stories/expert-' + index + '.webp'} width="550" height="550" loading="lazy" alt="" />
          <div><blockquote>“{story.quote}”</blockquote><figcaption><strong>{story.name}</strong><span>{story.field} · {story.earned} earned</span></figcaption></div>
        </figure>)}</div>
      </section>
      <section className="verify-section" id="trust"><div className="wrap verify-grid">
        <SectionTitle label="How we verify" title="Trust starts with the checks." />
        <dl>{verification.map(([title, detail], index) => <div key={title}><dt>{[<Fingerprint key="id" />, <ShieldCheck key="shield" />, <CircleDollarSign key="pay" />, <BadgeCheck key="badge" />][index]}{title}</dt><dd>{detail}</dd></div>)}</dl>
      </div></section>
      <section className="final-cta"><div className="wrap"><div><Globe2 size={33} /><h2>92 spots open<br />this round.</h2></div><Action to="/join" variant="white">Claim your profile</Action></div></section>
    </main>
    <footer className="footer"><div className="wrap"><Brand /><nav aria-label="Footer"><Link to="/expert">Expert workspace <ArrowRight size={13} /></Link><Link to="/researcher">Researcher workspace <ArrowRight size={13} /></Link><a href="#trust">How we verify</a></nav><ThemeToggle /></div></footer>
  </>;
}
const compactProgress = { current: { from: 0, to: 0, mix: 0 } };
