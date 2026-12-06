import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Check, ShieldCheck } from 'lucide-react';
import { Action, Brand, ExpertID, Eyebrow, ThemeToggle, useReducedMotion, writeStorage } from './shared.jsx';
import { fieldNames } from './data.js';

const steps = ['Apply', 'Verify', 'Choose fields', 'Done'];
const colors = ['#0a06f7', '#5b58ff', '#75b2f6', '#c6b8ff'];
export default function Join() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [fields, setFields] = useState([]);
  const [error, setError] = useState('');
  const heading = useRef();
  const reduced = useReducedMotion();
  useEffect(() => { document.title = 'Claim your expert profile — Terac'; }, []);
  useEffect(() => { if (step > 0) heading.current?.focus({ preventScroll: true }); }, [step]);
  function chooseField(field) {
    setFields(previous => previous.includes(field) ? previous.filter(item => item !== field) : [...previous, field]);
    setError('');
  }
  function continueJoin(event) {
    event.preventDefault();
    if (step === 0 && !name.trim()) { setError('Enter your name to continue.'); return; }
    if (step === 2) {
      if (!fields.length) { setError('Choose at least one field to continue.'); return; }
      if (!writeStorage('terac.expert.profile', { name: name.trim(), email: email.trim(), fields })) {
        setError('Your browser blocked local storage. Enable site storage and try again.');
        return;
      }
    }
    setError(''); setStep(step + 1);
  }
  return <div className="join-shell">
    <header className="wrap join-header"><Brand /><Link to="/">Exit onboarding</Link><ThemeToggle /></header>
    <main id="main" className="join-content">
      <div className="row spread join-progress-label"><Eyebrow>Claim your profile</Eyebrow><span>Step {step + 1} of 4</span></div>
      <progress value={step + 1} max="4" aria-label="Onboarding progress" />
      <ol className="stepper join-steps">{steps.map((title, index) => <li key={title} aria-current={step === index ? 'step' : undefined} className={index <= step ? 'step-current' : ''}><span>{index < step ? <Check size={13} /> : index + 1}</span>{title}</li>)}</ol>
      {step < 3 ? <form className="join-form" onSubmit={continueJoin} key={step}>
        {step === 0 && <><h1 ref={heading} tabIndex="-1">What’s your name?</h1><p>Use the name you’d like displayed on your expert profile.</p><label>Full name<input autoComplete="name" required maxLength={70} value={name} onChange={event => { setName(event.target.value); setError(''); }} placeholder="e.g. Alex Patel" /></label></>}
        {step === 1 && <><h1 ref={heading} tabIndex="-1">What’s your work email?</h1><p>Use a sample work email to try the verification step.</p><label>Work email<input type="email" autoComplete="email" required maxLength={100} value={email} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" /></label><p className="join-note"><ShieldCheck size={16} />Demo verification. No email is sent.</p></>}
        {step === 2 && <><h1 ref={heading} tabIndex="-1">Where do you have expertise?</h1><p>Choose the fields you’d like to match with.</p><div className="field-list" role="group" aria-label="Your fields">{fieldNames.map(field => <button className="chip" type="button" aria-pressed={fields.includes(field)} onClick={() => chooseField(field)} key={field}>{field}</button>)}</div></>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="row form-actions">{step > 0 && <Action variant="outline" arrow={false} onClick={() => { setError(''); setStep(step - 1); }}><ArrowLeft size={16} />Back</Action>}
          <Action type="submit">{step === 2 ? 'Create profile' : step === 1 ? 'Verify in demo' : 'Continue'}</Action></div>
      </form> : <section className="join-success join-form">
        {!reduced && <div className="confetti" aria-hidden="true">{Array.from({ length: 28 }, (_, index) => <i key={index} style={{ '--x': (index * 53 % 360 - 180) + 'px', '--y': (index * 31 % 160 - 85) + 'px', '--spin': (index * 53) + 'deg', '--confetti-color': colors[index % colors.length] }} />)}</div>}
        <BadgeCheck size={37} /><h1 ref={heading} tabIndex="-1">You’re in, {name.trim().split(' ')[0]}.</h1><p>Your demo profile is ready. Browse opportunities or finish adding attestations from your workspace.</p>
        <ExpertID name={name.trim()} field={fields.join(' · ')} years={0} studies={0} rate={70} /><Action to="/expert">Open expert workspace</Action>
      </section>}
    </main>
  </div>;
}
