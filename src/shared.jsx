import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Check, Moon, Sun } from 'lucide-react';

const Theme = createContext('light');
const systemTheme = () => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
export function useStored(key, initial) {
  const [value, setValue] = useState(() => readStorage(key, initial));
  const current = useRef(value);
  const update = useCallback(next => {
    const latest = readStorage(key, current.current);
    const resolved = typeof next === 'function' ? next(latest) : next;
    current.current = resolved;
    writeStorage(key, resolved);
    setValue(resolved);
  }, [key]);
  useEffect(() => {
    const sync = event => {
      if (event.key !== key && event.key !== null) return;
      const updated = readStorage(key, initial);
      current.current = updated;
      setValue(updated);
    };
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, [key, initial]);
  return [value, update];
}

export function ThemeProvider({ children }) {
  const [selection, setSelection] = useState(() => {
    try {
      const stored = localStorage.getItem('terac.theme');
      return stored === 'light' || stored === 'dark' ? stored : null;
    } catch { return null; }
  });
  const [system, setSystem] = useState(systemTheme);
  const theme = selection ?? system;
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystem(systemTheme());
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#07061C' : '#FFFFFF';
  }, [theme]);
  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setSelection(next);
    try { localStorage.setItem('terac.theme', next); } catch { /* Keep the current session usable. */ }
  }
  return <Theme.Provider value={{ theme, toggle }}>{children}</Theme.Provider>;
}

export function useTheme() { return useContext(Theme); }
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}
export function Brand({ linked = true }) {
  const mark = <><span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span><span>terac</span></>;
  return linked ? <Link to="/" className="brand" aria-label="Terac home">{mark}</Link> : <span className="brand">{mark}</span>;
}
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return <button type="button" className="icon-button theme-toggle" onClick={toggle} aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}>
    <Sun className="sun" size={17} /><Moon className="moon" size={17} />
  </button>;
}
export function Action({ to, children, variant = 'primary', arrow = true, ...props }) {
  const className = 'button ' + variant + (props.className ? ' ' + props.className : '');
  const content = <>{children}{arrow && <ArrowUpRight size={16} aria-hidden="true" />}</>;
  return to ? <Link {...props} to={to} className={className}>{content}</Link> :
    <button type="button" {...props} className={className}>{content}</button>;
}
export function Eyebrow({ children }) { return <p className="eyebrow"><i aria-hidden="true" />{children}</p>; }
export function SectionTitle({ label, title, children }) {
  return <div className="section-title"><Eyebrow>{label}</Eyebrow><h2>{title}</h2>{children && <p>{children}</p>}</div>;
}
export function Skeleton({ kind = 'card' }) {
  return <div className={'skeleton skeleton-' + kind} role="status"><span className="sr-only">Loading</span><span /><span /><span /></div>;
}
export function Empty({ title, children, action, to, onAction }) {
  return <div className="empty"><div className="empty-art" aria-hidden="true"><span /><span /><ArrowDownRight size={30} /></div><h2>{title}</h2><p>{children}</p>{action && <Action to={to} onClick={onAction}>{action}</Action>}</div>;
}
export function Badge({ children, tone = 'neutral' }) { return <span className={'badge ' + tone}>{children}</span>; }
export function Ring({ value, label }) {
  return <span className="ring" style={{ '--ring-value': value + '%' }} aria-label={label ?? (value + ' percent')}>
    <span>{value}%</span>
  </span>;
}
export function Toast({ message }) {
  return <div className="toast-region" role="status">{message && <div className="toast"><Check size={16} aria-hidden="true" />{message}</div>}</div>;
}
export function useToast() {
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 4200);
    return () => clearTimeout(id);
  }, [notice]);
  return [notice?.message, message => setNotice({ message })];
}

export function ExpertID({ name = 'Alex Patel', field = 'Product & engineering', years = 8, studies = 18, rate = 120, flipped = false }) {
  return <div className="expert-id">
    <div className="id-header"><Brand linked={false} /><span>EXPERT ID</span></div>
    {flipped ? <><p className="id-name">Verification record</p><p>Identity · Work history · Email · Device</p><div className="id-footer"><span>TERAC VERIFIED</span><Check size={18} /></div></> :
      <><p className="id-name">{name}</p><p>{field}</p><div className="id-footer"><span>{years} yrs experience</span><span>{studies} studies</span><span>${rate}/hr</span></div></>}
  </div>;
}
