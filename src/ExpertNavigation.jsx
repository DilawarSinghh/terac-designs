import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, FileCheck2, House, Menu, Search, Settings, UserRound, Wallet, X } from 'lucide-react';
import { Badge, ThemeToggle, useStored } from './shared.jsx';

export const expertTabs = [
  { label: 'Overview', path: '', Icon: House },
  { label: 'Opportunities', path: '/opportunities', Icon: Search },
  { label: 'Applications', path: '/applications', Icon: FileCheck2 },
  { label: 'Payouts', path: '/payouts', Icon: Wallet },
  { label: 'Profile and attestations', path: '/profile', Icon: UserRound },
  { label: 'Settings', path: '/settings', Icon: Settings },
];

const expertPath = path => '/expert' + path;

function WorkspaceBrand() {
  return <Link className="workspace-brand" to="/">
    <span className="workspace-mark"><img src="/home/terac-wordmark.svg" alt="" width="175" height="56" /></span>
    <span className="workspace-brand-text">Terac <small>Expert workspace</small></span>
  </Link>;
}

function WorkspaceLink({ tab: { label, path, Icon }, onNavigate }) {
  return <NavLink to={expertPath(path)} end onClick={onNavigate} className="workspace-link" aria-label={label}>
    <Icon size={19} aria-hidden="true" /><span>{label}</span>
  </NavLink>;
}

function SidebarContents({ name, close }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  return <>
    <div className="workspace-sidebar-head">
      <WorkspaceBrand />
      {close && <button type="button" onClick={close} className="workspace-icon" aria-label="Close navigation"><X size={19} /></button>}
    </div>
    <nav className="workspace-nav" aria-label={close ? 'Expert menu' : 'Expert navigation'}>
      <p aria-hidden="true">Workspace</p>
      {expertTabs.slice(0, 4).map(tab => <WorkspaceLink key={tab.path} tab={tab} onNavigate={close} />)}
      <p aria-hidden="true">Account</p>
      {expertTabs.slice(4).map(tab => <WorkspaceLink key={tab.path} tab={tab} onNavigate={close} />)}
    </nav>
    <div className="workspace-sidebar-foot">
      <Link className="workspace-link" to="/" aria-label="Back to Terac" onClick={close}><ArrowLeft size={18} aria-hidden="true" /><span>Back to Terac</span></Link>
      <Link className="workspace-account" to="/expert/profile" onClick={close}>
        <span className="workspace-avatar" aria-hidden="true">{initials}</span>
        <span className="workspace-account-text"><strong>{name}</strong><small>Expert account</small></span>
        <ChevronRight size={15} className="workspace-account-arrow" aria-hidden="true" />
      </Link>
    </div>
  </>;
}

function QuickNavigation({ dialog }) {
  const [query, setQuery] = useState('');
  const searchable = [
    ...expertTabs,
    { label: 'Terac homepage', path: '/', Icon: ArrowLeft },
  ];
  const matches = searchable.filter(tab => tab.label.toLowerCase().includes(query.trim().toLowerCase()));
  function close() { dialog.current.close(); }

  return <dialog ref={dialog} className="workspace-search-dialog" aria-labelledby="workspace-search-heading"
    onClose={() => setQuery('')} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="workspace-search-content">
      <div className="workspace-search-heading">
        <h2 id="workspace-search-heading">Jump to a page</h2>
        <button type="button" className="workspace-icon" onClick={close} aria-label="Close quick navigation"><X size={18} /></button>
      </div>
      <label className="workspace-search-field"><Search size={18} aria-hidden="true" />
        <input type="search" placeholder="Search workspace pages" aria-label="Search workspace pages" value={query}
          onChange={event => setQuery(event.target.value)} autoFocus
          onKeyDown={event => {
            if (event.key !== 'ArrowDown') return;
            const first = dialog.current.querySelector('.workspace-search-list a');
            if (first) { event.preventDefault(); first.focus(); }
          }} />
      </label>
      <div className="workspace-search-list" onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          const links = [...event.currentTarget.querySelectorAll('a')];
          const index = links.indexOf(document.activeElement);
          const next = links[index + (event.key === 'ArrowDown' ? 1 : -1)];
          event.preventDefault();
          if (next) next.focus();
          else if (event.key === 'ArrowUp') dialog.current.querySelector('input').focus();
        }
      }}>
        {matches.map(({ label, path, Icon }) => <Link key={path} to={path === '/' ? '/' : expertPath(path)} onClick={close}>
          <Icon size={17} aria-hidden="true" /><span>{label}</span><ArrowRight size={16} aria-hidden="true" />
        </Link>)}
        {!matches.length && <p role="status">No matching workspace pages.</p>}
      </div>
    </div>
  </dialog>;
}

export default function ExpertNavigation({ page, name, children }) {
  const [collapsed, setCollapsed] = useStored('terac.expert.navigation.collapsed', false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = 'expert-navigation-drawer';
  const drawer = useRef();
  const search = useRef();
  const activeTab = expertTabs.find(tab => tab.path === (page ? '/' + page : '')) ?? expertTabs[0];

  function closeDrawer() { drawer.current.close(); }
  function openDrawer() {
    if (!drawer.current.open) {
      drawer.current.showModal();
      setDrawerOpen(true);
    }
  }
  function openSearch() { if (!search.current.open) search.current.showModal(); }

  useEffect(() => {
    const desktop = matchMedia('(min-width: 760px)');
    function onResize() { if (desktop.matches && drawer.current.open) drawer.current.close(); }
    function onShortcut(event) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      search.current.showModal();
    }
    desktop.addEventListener('change', onResize);
    addEventListener('keydown', onShortcut);
    return () => {
      desktop.removeEventListener('change', onResize);
      removeEventListener('keydown', onShortcut);
    };
  }, []);

  return <div className="expert-shell" data-nav-collapsed={collapsed}>
    <aside className="workspace-sidebar-slot">
      <div className="workspace-sidebar" id="expert-sidebar"><SidebarContents name={name} /></div>
    </aside>
    <div className="expert-main">
      <header className="workspace-topbar">
        <div className="workspace-top-start">
          <button type="button" className="workspace-icon desktop-sidebar-toggle" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-controls="expert-sidebar" aria-expanded={!collapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(value => !value)}>
            <span className="workspace-rail-handle" aria-hidden="true"><ChevronLeft size={15} /></span>
          </button>
          <button type="button" className="workspace-icon mobile-drawer-toggle" aria-label="Open navigation" aria-controls={drawerId} aria-expanded={drawerOpen} onClick={openDrawer}><Menu size={19} /></button>
          <span className="workspace-breadcrumb"><span>Workspace</span><ChevronRight size={14} aria-hidden="true" /><strong>{activeTab.label}</strong></span>
        </div>
        <div className="workspace-top-end">
          <Badge>Demo workspace</Badge>
          <button type="button" className="workspace-search-button" aria-label="Jump to a page" aria-keyshortcuts="Control+K Meta+K" onClick={openSearch}>
            <Search size={17} aria-hidden="true" /><span>Jump to a page</span>
          </button>
          <ThemeToggle />
        </div>
      </header>
      <main id="main" className="dash-content"><div className="expert-route" key={page}>{children}</div></main>
    </div>
    <nav className="workspace-tabbar" aria-label="Expert navigation">
      {expertTabs.slice(0, 3).map(tab => <WorkspaceLink key={tab.path} tab={tab} />)}
      <button type="button" aria-controls={drawerId} aria-expanded={drawerOpen} onClick={openDrawer}><Menu size={20} aria-hidden="true" /><span>Menu</span></button>
    </nav>
    <dialog className="workspace-drawer" id={drawerId} ref={drawer} aria-label="Expert navigation drawer" onClose={() => setDrawerOpen(false)}
      onClick={event => { if (event.target === event.currentTarget) closeDrawer(); }}>
      <div className="workspace-drawer-content"><SidebarContents name={name} close={closeDrawer} /></div>
    </dialog>
    <QuickNavigation dialog={search} />
  </div>;
}
