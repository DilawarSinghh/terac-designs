import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, ChevronDown, Clock3, Code2, HeartPulse, PencilRuler, Scale } from 'lucide-react';
import { ThemeToggle, useReducedMotion } from './shared.jsx';
import { money, opportunities } from './data.js';
import LandingCursor from './LandingCursor.jsx';
import './home.css';

const fields = [
  { id: 'design', label: 'Design', icon: PencilRuler, studyId: 'design-tools', caption: 'Product design', tone: 'design' },
  { id: 'healthcare', label: 'Healthcare', icon: HeartPulse, studyId: 'clinical-review', caption: 'Clinical practice', tone: 'healthcare' },
  { id: 'law', label: 'Law', icon: Scale, studyId: 'contract-review', caption: 'Commercial law', tone: 'law' },
  { id: 'engineering', label: 'Engineering', icon: Code2, studyId: 'cloud-workflow', caption: 'Platform engineering', tone: 'engineering' },
].map(field => ({ ...field, study: opportunities.find(study => study.id === field.studyId) }));

const steps = [
  ['Tell us what you do', 'Create a profile and choose the fields where you have professional experience.'],
  ['Pick a study that fits', 'Check the task, eligibility, rate and time commitment before you apply.'],
  ['Share your expertise', 'Join an interview, complete a survey, or evaluate an AI response.'],
  ['Track your payout', 'See your study status and payment details in your expert dashboard.'],
];

const faqs = [
  ['What kinds of work can I do?', 'Projects include research interviews, surveys and AI evaluation. Each study explains the work, the time it takes and who can apply.'],
  ['Do I need experience in research?', 'Many studies look for experience in a particular industry or with a specific tool. Read the study’s eligibility details to see whether your experience fits.'],
  ['How do I find out what a study pays?', 'Each listing shows the rate and expected time. The study details also show the total reward for the listed task.'],
];

const studyLink = study => '/expert/opportunities?study=' + study.id;

function Wordmark() {
  return <Link to="/" className="terac-wordmark" aria-label="Terac home">
    <img src="/home/terac-wordmark.svg" alt="" width="175" height="56" />
  </Link>;
}

function HomeHeader() {
  return <header className="landing-header">
    <div className="home-wrap landing-header-inner">
      <Wordmark />
      <nav aria-label="Main navigation">
        <a href="#how-it-works">How it works</a>
        <a href="#opportunities">Opportunities</a>
        <Link to="/researcher">For researchers</Link>
      </nav>
      <div className="landing-header-actions">
        <ThemeToggle />
        <Link className="landing-link dashboard-link" to="/expert">Expert dashboard</Link>
        <Link className="landing-button" to="/join">Join Terac <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
    </div>
  </header>;
}

function FeaturedStudy({ study }) {
  return <article className="featured-study">
    <div className="featured-study-top"><span><i /> Sample {study.type.toLowerCase()}</span><span><Clock3 size={14} aria-hidden="true" /> {study.minutes} min</span></div>
    <h2>{study.title}</h2>
    <p>{study.eligibility}</p>
    <div className="featured-study-actions">
      <span className="featured-rate">{money(study.rate)}<small>/hr</small></span>
      <Link to={studyLink(study)} aria-label={'View study: ' + study.title}>View study <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </div>
  </article>;
}

function Hero() {
  const [selection, setSelection] = useState({ index: 0, direction: 'forward' });
  const selected = fields[selection.index];
  const active = selected.id;

  function chooseField(index) {
    setSelection(current => index === current.index ? current : {
      index,
      direction: index > current.index ? 'forward' : 'backward',
    });
  }
  const scene = useRef();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const element = scene.current;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    let pointer = null;
    let frame = 0;

    function update() {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const drift = Math.max(-16, Math.min(38, (160 - rect.top) * .19));
      element.style.setProperty('--artwork-drift', drift + 'px');
      const x = pointer ? Math.max(0, Math.min(1, (pointer.x - rect.left) / rect.width)) : .5;
      const y = pointer ? Math.max(0, Math.min(1, (pointer.y - rect.top) / rect.height)) : .5;
      element.style.setProperty('--scene-x', x * 100 + '%');
      element.style.setProperty('--scene-y', y * 100 + '%');
      element.style.setProperty('--artwork-pan', (x - .5) * -26 + 'px');
      element.style.setProperty('--artwork-tilt-x', ((.5 - y) * 6) + 'deg');
      element.style.setProperty('--artwork-tilt-y', ((x - .5) * 8) + 'deg');
    }

    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function trackPointer(event) {
      if (!finePointer.matches || event.pointerType === 'touch') return;
      pointer = { x: event.clientX, y: event.clientY };
      element.classList.add('scene-tracking');
      requestUpdate();
    }
    function resetPointer() {
      pointer = null;
      element.classList.remove('scene-tracking');
      requestUpdate();
    }

    update();
    element.addEventListener('pointermove', trackPointer, { passive: true });
    element.addEventListener('pointerleave', resetPointer);
    addEventListener('scroll', requestUpdate, { passive: true });
    addEventListener('resize', requestUpdate);
    return () => {
      element.removeEventListener('pointermove', trackPointer);
      element.removeEventListener('pointerleave', resetPointer);
      removeEventListener('scroll', requestUpdate);
      removeEventListener('resize', requestUpdate);
      cancelAnimationFrame(frame);
      element.classList.remove('scene-tracking');
      for (const property of ['--artwork-drift', '--scene-x', '--scene-y', '--artwork-pan', '--artwork-tilt-x', '--artwork-tilt-y']) {
        element.style.removeProperty(property);
      }
    };
  }, [reduced]);

  return <section className="home-wrap landing-hero" aria-labelledby="landing-title">
    <div className="landing-copy">
      <h1 id="landing-title"><span className="hero-line">Get paid for</span><br className="hero-break" /> <span className="hero-line">your <em>expertise.</em></span></h1>
      <p>Work with research teams and AI labs on projects that value what you know.</p>
      <div className="landing-hero-actions">
        <a className="landing-button" href="#opportunities">Explore paid studies <ArrowRight size={18} aria-hidden="true" /></a>
        <a className="landing-link" href="#how-it-works">How it works <ChevronDown size={15} aria-hidden="true" /></a>
      </div>
      <div className="landing-picker" role="group" aria-labelledby="landing-field-label">
        <p id="landing-field-label">Explore by field</p>
        <div>
          {fields.map(({ id, label, icon: Icon }, index) => <button
            className="field-choice" key={id} type="button" aria-pressed={active === id}
            aria-controls="featured-field" onClick={() => chooseField(index)}>
            <Icon size={15} aria-hidden="true" /> {label}
          </button>)}
        </div>
      </div>
    </div>
    <div className={'landing-scene tone-' + selected.tone} data-direction={selection.direction} ref={scene}>
      <div className="landing-artwork">
        {fields.map(field => <img key={field.id}
          className={active === field.id ? 'artwork-current' : ''}
          src={'/home/' + field.id + '.webp'} alt="" width="768" height="512"
          fetchPriority={field.id === fields[0].id ? 'high' : 'auto'} />)}
      </div>
      <div className="landing-scene-light" aria-hidden="true" />
      <div className="landing-reflection" key={'reflection-' + active} aria-hidden="true" />
      <div className="landing-artwork-caption" key={active}><i />{selected.caption}</div>
      <div className="landing-feature" id="featured-field" aria-live="polite" aria-atomic="true">
        <FeaturedStudy key={active} study={selected.study} />
      </div>
    </div>
  </section>;
}

function StudyList() {
  return <section className="landing-list home-wrap" id="opportunities" aria-labelledby="landing-opportunities-title">
    <div className="landing-section-head" data-landing-reveal>
      <div><h2 id="landing-opportunities-title">Find work in your field.</h2><p>See what a paid study looks like before you apply.</p></div>
      <Link className="landing-link" to="/expert/opportunities">Browse all demo studies <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div>
    <div className="landing-study-grid">
      {fields.map(({ id, label, icon: Icon, study, tone }) => <Link
        className={'landing-study-tile tone-' + tone} key={id} to={studyLink(study)} data-landing-reveal>
        <div className="landing-tile-head"><span><Icon size={18} aria-hidden="true" /> {label}</span><ArrowUpRight size={18} aria-hidden="true" /></div>
        <h3>{study.title}</h3>
        <div className="landing-tile-meta"><span>{study.type} · {study.minutes} min</span><strong>{money(study.rate)}/hr</strong></div>
      </Link>)}
    </div>
    <p className="landing-sample-note">Sample studies and rates shown.</p>
  </section>;
}

function HowItWorks() {

  return <section className="landing-how" id="how-it-works" aria-labelledby="landing-how-title">
    <div className="home-wrap landing-how-inner">
      <div data-landing-reveal><h2 id="landing-how-title">From profile<br /> to payout.</h2><p>Get started with work that fits your experience.</p>
        <Link className="landing-button" to="/join">Create your profile <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <ol>{steps.map(([title, detail], index) => <li key={title} data-landing-reveal><span aria-hidden="true">{index + 1}</span><div><h3>{title}</h3><p>{detail}</p></div></li>)}</ol>
    </div>
  </section>;
}

export default function Home() {
  const { hash } = useLocation();
  const landing = useRef();
  const reduced = useReducedMotion();
  useEffect(() => { document.title = 'Terac — Get paid for your expertise'; }, []);
  useEffect(() => {
    const anchor = document.getElementById(hash.slice(1));
    if (anchor && hash !== '#main') anchor.scrollIntoView();
  }, [hash]);

  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('landing-revealed');
        observer.unobserve(target);
      }
    }, { threshold: .16 });
    for (const section of landing.current.querySelectorAll('[data-landing-reveal]')) observer.observe(section);
    return () => observer.disconnect();
  }, [reduced]);

  return <div className="terac-landing" ref={landing}>
    <LandingCursor landing={landing} />
    <HomeHeader />
    <main id="main">
      <Hero />
      <StudyList />
      <HowItWorks />
      <section className="home-wrap landing-faq" aria-labelledby="landing-faq-title">
        <h2 id="landing-faq-title" data-landing-reveal>Questions, answered.</h2>
        <div>{faqs.map(([question, answer]) => <details key={question} data-landing-reveal><summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
      </section>
      <section className="landing-research">
        <div className="home-wrap landing-research-inner" data-landing-reveal>
          <div><BriefcaseBusiness size={24} aria-hidden="true" /><h2>Running a study?</h2><p>Find people with the experience your research needs.</p></div>
          <Link className="landing-button landing-button-white" to="/researcher">Explore the researcher workspace <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    </main>
    <footer className="home-wrap landing-footer">
      <Wordmark />
      <nav aria-label="Footer"><Link to="/expert">Expert dashboard</Link><Link to="/researcher">For researchers</Link><a href="#how-it-works">How it works</a></nav>
      <ThemeToggle />
    </footer>
  </div>;
}
