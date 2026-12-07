import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  BookOpen,
  Boxes,
  BrainCircuit,
  Code2,
  ListChecks,
  SquareCode,
  ClipboardCheck,
  NotebookPen,
  CircleAlert,
  ChartNoAxesCombined,
  MessagesSquare,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Search,
  Clock3,
  Play,
  Pause,
  Check,
  Sprout,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { Dashboard, Roadmap, Learn, ExercisePage, Leetcode, Patterns } from './CoursePages';
const Notebook = lazy(() => import('./UtilityPages').then((m) => ({ default: m.Notebook })));
const Mistakes = lazy(() => import('./UtilityPages').then((m) => ({ default: m.Mistakes })));
const Analytics = lazy(() => import('./UtilityPages').then((m) => ({ default: m.Analytics })));
const StudyGuide = lazy(() => import('./UtilityPages').then((m) => ({ default: m.StudyGuide })));
const SettingsPage = lazy(() => import('./AccountSettings'));
import { flushProgress, useProfile, useStore } from './store';
import { AuthProvider, Protected } from './Auth';
import { ThemeProvider, ThemeSelect, useTheme } from './theme';
import {
  Logo,
  Welcome,
  SignIn,
  AuthComplete,
  Onboarding,
  PublicPreview,
  Legal,
} from './PublicPages';
import { GlobalSearch, NotificationCenter, Snippets } from './Productivity';
import { AppContext, PageIntro, time } from './ui';
const Visualizer = lazy(() => import('./Visualizer'));
const navigation = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/roadmap', label: '45-Day Roadmap', icon: Map },
  { path: '/learn', label: 'Learn DSA', icon: BookOpen },
  { path: '/visualizer', label: 'Algorithm Visualizer', icon: Boxes },
  { path: '/patterns', label: 'Pattern Laboratory', icon: BrainCircuit },
  { path: '/playground', label: 'Coding Playground', icon: SquareCode },
  { path: '/practice', label: 'Practice Problems', icon: ListChecks },
  { path: '/leetcode', label: 'LeetCode Tracker', icon: Code2 },
  { path: '/assessments', label: 'Assessments', icon: ClipboardCheck },
  { path: '/notebook', label: 'Revision Notebook', icon: NotebookPen },
  { path: '/mistakes', label: 'Mistake Notebook', icon: CircleAlert },
  { path: '/analytics', label: 'Performance Analytics', icon: ChartNoAxesCombined },
  { path: '/tutor', label: 'Study Companion', icon: MessagesSquare },
  { path: '/settings', label: 'Settings', icon: Settings },
];
function Shell() {
  const { setTheme } = useTheme();
  const p = useProfile(),
    store = useStore();
  const [collapsed, setCollapsed] = useState(false),
    [mobile, setMobile] = useState(false),
    [running, setRunning] = useState(false),
    [seconds, setSeconds] = useState<number>(() => {
      try {
        const saved = JSON.parse(sessionStorage.getItem('dsa-timer') ?? 'null');
        return saved?.profileId === p.id && Number.isInteger(saved.seconds) && saved.seconds >= 0
          ? saved.seconds
          : 0;
      } catch {
        return 0;
      }
    }),
    [toast, setToast] = useState(''),
    [searchOpen, setSearchOpen] = useState(false);
  const lastTick = useRef(0);
  const location = useLocation();
  const route = navigation.find((n) =>
    n.path === '/dashboard'
      ? location.pathname === '/dashboard'
      : location.pathname.startsWith(n.path),
  );
  useEffect(() => {
    setTheme(p.theme);
  }, [p.theme, setTheme]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
  useEffect(() => {
    setMobile(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);
  useEffect(() => {
    if (!running) return;
    lastTick.current = Date.now();
    const id = setInterval(() => {
      const delta = Math.floor((Date.now() - lastTick.current) / 1000);
      if (delta > 0) {
        setSeconds((s) => s + delta);
        lastTick.current += delta * 1000;
      }
    }, 250);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    try {
      sessionStorage.setItem('dsa-timer', JSON.stringify({ profileId: p.id, seconds }));
    } catch {}
  }, [p.id, seconds]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 8000);
    return () => clearTimeout(timer);
  }, [toast]);
  const endSession = () => {
    setRunning(false);
    if (seconds > 0) {
      store.patch({ sessions: [...p.sessions, { date: new Date().toISOString(), seconds }] });
      setSeconds(0);
      setToast(
        `Saved ${Math.floor(seconds / 60)}m ${seconds % 60}s of study time. Take a good break.`,
      );
    } else setToast('Start the study timer whenever you want to record a session.');
  };
  return (
    <AppContext.Provider
      value={{
        notify: setToast,
        seconds,
        running,
        toggleTimer: () => setRunning((v) => !v),
        endSession,
      }}
    >
      <div
        className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''} ${p.focus ? 'focus-mode' : ''}`}
      >
        <a className="skip-link" href="#main-content">
          Skip to lesson content
        </a>
        {mobile && (
          <button
            className="mobile-backdrop"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          />
        )}
        <aside className={`sidebar ${mobile ? 'mobile-open' : ''}`}>
          <Logo home="/dashboard" />
          <div className="sidebar-section-label">YOUR LEARNING JOURNEY</div>
          <nav className="main-nav" aria-label="Main navigation">
            {navigation.map(({ path, label, icon: Icon }, i) => (
              <div key={path} className={i === 9 || i === 13 ? 'nav-divider' : ''}>
                <NavLink
                  to={path === '/learn' ? `/learn/${p.currentDay}` : path}
                  end={path === '/dashboard'}
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  title={collapsed ? label : undefined}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                  {path === '/roadmap' && <span className="nav-count">45</span>}
                </NavLink>
              </div>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="gentle-note">
              <Sprout size={19} />
              <p>
                A little practice.
                <br />
                <strong>A little more confidence.</strong>
              </p>
            </div>
            <button
              className="collapse-button"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
              <span>Collapse sidebar</span>
            </button>
          </div>
        </aside>
        <div className="app-main">
          <header className="topbar">
            <div className="breadcrumb">
              <button
                className="icon-button mobile-menu"
                aria-label="Open navigation"
                onClick={() => setMobile(!mobile)}
              >
                {mobile ? <X size={20} /> : <Menu size={20} />}
              </button>
              <span className="breadcrumb-home">Your workspace</span>
              <span className="breadcrumb-slash">/</span>
              <strong>{route?.label ?? 'Learning space'}</strong>
            </div>
            <div className="topbar-right">
              <button
                className="header-search"
                onClick={() => setSearchOpen(true)}
                aria-label="Search your learning space"
              >
                <Search size={16} />
                <span>Search anything</span>
                <kbd>⌘ K</kbd>
              </button>
              <ThemeSelect />
              <NotificationCenter />
              <span className="developer-credit">
                Developed by <strong>Hemanth</strong>
              </span>
              <Link
                className="avatar"
                title="Your profile and settings"
                aria-label="Open your profile settings"
                to="/settings"
              >
                {p.name.slice(0, 1).toUpperCase()}
              </Link>
            </div>
          </header>
          <div className="workspace-toolbar">
            <span>
              <span className="tiny-dot" />
              {p.simple
                ? 'Simple mode · Big ideas, plain English'
                : 'Standard mode · Keep thinking independently'}
            </span>
            <div>
              <button
                className="timer-chip"
                onClick={() => setRunning(!running)}
                aria-label={running ? 'Pause study timer' : 'Start study timer'}
              >
                <Clock3 size={14} />
                {time(seconds)}
                {running ? <Pause size={12} /> : <Play size={12} />}
              </button>
              <span className={`save-indicator ${store.saveState}`} role="status">
                {store.saveState === 'saved'
                  ? 'All changes saved'
                  : store.saveState === 'saving'
                    ? 'Saving…'
                    : store.saveState === 'pending'
                      ? 'Changes waiting to save'
                      : store.saveState === 'error'
                        ? 'Save needs attention'
                        : 'Your workspace'}
              </span>
              <button
                className="text-button"
                aria-label={p.focus ? 'Exit focus mode' : 'Enter focus mode'}
                onClick={() => store.patch({ focus: !p.focus })}
              >
                {p.focus ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                <span>{p.focus ? 'Exit focus' : 'Focus'}</span>
              </button>
              <Link className="text-button" to="/tutor">
                Study guide
              </Link>
            </div>
          </div>
          <main id="main-content" tabIndex={-1}>
            <Suspense fallback={<p className="loading">Opening your learning space…</p>}>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/roadmap" element={<Roadmap />} />
                <Route path="/learn" element={<Navigate replace to={`/learn/${p.currentDay}`} />} />
                <Route path="/learn/:day" element={<Learn key={p.id} />} />
                <Route
                  path="/visualizer"
                  element={
                    <>
                      <PageIntro
                        eyebrow="MAKE THE INVISIBLE VISIBLE"
                        title="See what the algorithm is thinking."
                        description="A real execution trace. Move forward, step back, change the language, and watch every state."
                      />
                      <Visualizer />
                    </>
                  }
                />
                <Route path="/patterns" element={<Patterns />} />
                <Route
                  path="/playground"
                  element={<ExercisePage key={`play-${p.id}`} mode="playground" />}
                />
                <Route path="/practice" element={<ExercisePage key={`practice-${p.id}`} />} />
                <Route path="/leetcode" element={<Leetcode />} />
                <Route
                  path="/assessments"
                  element={<ExercisePage key={`assessment-${p.id}`} mode="assessment" />}
                />
                <Route path="/notebook" element={<Notebook key={p.id} />} />
                <Route path="/mistakes" element={<Mistakes />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/tutor" element={<StudyGuide key={p.id} />} />
                <Route path="/settings" element={<SettingsPage key={p.id} />} />
                <Route path="/snippets" element={<Snippets />} />
                <Route
                  path="*"
                  element={
                    <div className="empty-state">
                      <h1>This page wandered off.</h1>
                      <Link to="/dashboard" className="button primary">
                        Back to your dashboard
                      </Link>
                    </div>
                  }
                />
              </Routes>
            </Suspense>
          </main>
          <footer className="site-footer">
            <span>
              DSA Mastery Lab <i>·</i> Learn a little. Understand a lot.
            </span>
            <span>
              Made for curious minds. <span className="pink-text">By Hemanth.</span>
            </span>
          </footer>
        </div>
        {toast && (
          <div className="toast" role="status">
            <Check size={17} />
            <span>{toast}</span>
            <button aria-label="Dismiss notification" onClick={() => setToast('')}>
              <X size={16} />
            </button>
          </div>
        )}
        <GlobalSearch open={searchOpen} close={() => setSearchOpen(false)} />
        {store.saveState === 'error' && (
          <div className="save-warning" role="alert">
            <span>{store.saveError}</span>
            <button className="button small" onClick={() => void flushProgress().catch(() => {})}>
              Retry saving
            </button>
            <Link to="/settings">Export your work</Link>
          </div>
        )}
      </div>
    </AppContext.Provider>
  );
}
export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/session-expired" element={<SignIn />} />
            <Route path="/auth/complete" element={<AuthComplete />} />
            <Route
              path="/onboarding"
              element={
                <Protected>
                  <Onboarding />
                </Protected>
              }
            />
            <Route path="/preview" element={<PublicPreview />} />
            <Route path="/privacy" element={<Legal kind="privacy" />} />
            <Route path="/terms" element={<Legal kind="terms" />} />
            <Route path="/recovery" element={<Legal kind="recovery" />} />
            <Route
              path="/*"
              element={
                <Protected>
                  <Shell />
                </Protected>
              }
            />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
