import { StrictMode, lazy, Suspense, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import '@fontsource-variable/inter-tight';
import './styles.css';
import { ThemeProvider, Skeleton, useReducedMotion } from './shared.jsx';

const Home = lazy(() => import('./Home.jsx'));
const Expert = lazy(() => import('./Expert.jsx'));
const Researcher = lazy(() => import('./Researcher.jsx'));
const Join = lazy(() => import('./Join.jsx'));

function NavigationEffects() {
  const { pathname, hash } = useLocation();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (pathname === '/' && hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  useEffect(() => {
    if (pathname !== '/' || reduced) return;
    let lenis;
    let active = true;
    import('lenis').then(({ default: Lenis }) => {
      if (active) lenis = new Lenis({ autoRaf: true, anchors: { offset: -88 } });
    });
    return () => { active = false; lenis?.destroy(); };
  }, [pathname, reduced]);
  useEffect(() => {
    const update = () => {
      const maximum = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--page-progress', maximum > 0 ? window.scrollY / maximum : 0);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
  }, [pathname]);
  return null;
}

function LegacyDashboard() {
  const { hash } = useLocation();
  const suffix = hash === '#opportunities' || hash === '#applications' ? '/' + hash.slice(1) : '';
  return <Navigate to={'/expert' + suffix} replace />;
}

function App() {
  return <ThemeProvider><BrowserRouter>
    <NavigationEffects />
    <a className="skip" href="#main">Skip to content</a>
    <div className="page-progress" aria-hidden="true" />
    <Suspense fallback={<Skeleton kind="page" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/expert/*" element={<Expert />} />
        <Route path="/researcher/*" element={<Researcher />} />
        <Route path="/join" element={<Join />} />
        <Route path="/dashboard/*" element={<LegacyDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter></ThemeProvider>;
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
