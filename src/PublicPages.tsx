import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Layers3,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from './Auth';
import { ThemeSelect, useTheme } from './theme';
import { flushProgress, legacyProfiles, useProfile, useStore } from './store';
import { lessons, getLesson, phases } from './core/curriculum';
import { trace } from './core/trace';
import { api } from './api';
import { Badge } from './ui';
const Scene = lazy(() => import('./Scene'));
const Visualizer = lazy(() => import('./Visualizer'));
export function Logo({ home = '/' }: { home?: string }) {
  return (
    <Link className="brand" to={home} aria-label="DSA Mastery Lab home">
      <img src="/logo.svg" width="38" height="38" alt="" />
      <div>
        <strong>
          DSA <span>Mastery</span> Lab
        </strong>
        <small>Learn. Think. Implement. Master.</small>
      </div>
    </Link>
  );
}
export function PublicHeader() {
  const { user } = useAuth();
  return (
    <header className="public-header">
      <Logo />
      <nav aria-label="Public navigation">
        <Link className="public-nav-link" to="/preview">
          Explore a lesson
        </Link>
        <ThemeSelect />
        <span className="developer-credit">
          Developed by <strong>Hemanth</strong>
        </span>
        <Link className="button small" to={user ? '/dashboard' : '/signin'}>
          {user ? 'Your workspace' : 'Sign in'}
        </Link>
      </nav>
    </header>
  );
}
export function PublicFooter() {
  return (
    <footer className="public-footer">
      <Logo />
      <span>One idea at a time. A little more confidence.</span>
      <div>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/recovery">Account help</Link>
      </div>
    </footer>
  );
}
function AlgorithmPreview() {
  const steps = useMemo(() => trace('reverse', [2, 4, 6, 8]), []);
  const [at, setAt] = useState(0),
    [three, setThree] = useState(false);
  const step = steps[at];
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    if (!media.matches) setThree(true);
  }, []);
  return (
    <div className="welcome-demo">
      <div className="demo-header">
        <span>
          <span className="tiny-dot" /> ARRAY REVERSAL
        </span>
        <Badge tone="neutral">Real steps. Clear thinking.</Badge>
      </div>
      <div className="welcome-scene">
        {three ? (
          <PreviewBoundary fallback={<PreviewBoxes step={step} />}>
            <Suspense fallback={<PreviewBoxes step={step} />}>
              <Scene step={step} algorithm="reverse" reset={0} />
            </Suspense>
          </PreviewBoundary>
        ) : (
          <PreviewBoxes step={step} />
        )}
      </div>
      <div className="demo-explanation">
        <span>
          STEP {at + 1} / {steps.length}
        </span>
        <p aria-live="polite">{step.explanation}</p>
      </div>
      <div className="demo-controls">
        <button className="icon-button" aria-label="Reset preview" onClick={() => setAt(0)}>
          <RotateCcw size={17} />
        </button>
        <button className="button small primary" onClick={() => setAt((at + 1) % steps.length)}>
          <Play size={14} />
          {at === steps.length - 1 ? 'Replay' : 'Next operation'}
        </button>
        <button className="text-button" onClick={() => setThree(!three)}>
          {three ? 'Simplify to 2D' : 'Explore in 3D'}
        </button>
      </div>
    </div>
  );
}
import { Component } from 'react';
import type { ReactNode } from 'react';
import type { Step } from './core/trace';
class PreviewBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function PreviewBoxes({ step }: { step: Step }) {
  return (
    <div className="preview-boxes">
      {step.values.map((value, i) => (
        <div key={i}>
          <span>
            {Object.entries(step.pointers)
              .filter(([, v]) => v === i)
              .map(([k]) => k)
              .join(' / ')}
          </span>
          <strong className={step.active.includes(i) ? 'current' : ''}>{value}</strong>
          <small>index {i}</small>
        </div>
      ))}
    </div>
  );
}
export function Welcome() {
  const { user } = useAuth();
  return (
    <div className="public-page">
      <PublicHeader />
      <main className="welcome-main">
        <section className="welcome-hero">
          <div className="welcome-copy">
            <Badge>
              <Sparkles size={14} />
              YOUR NEXT IDEA STARTS HERE
            </Badge>
            <h1>
              Don’t just learn code.
              <br />
              <em>Learn how to think.</em>
            </h1>
            <p>
              Turn “I don’t know where to start” into a clear first step. Explore data structures
              and algorithms through small examples, real visualizations, and practice that makes
              you think.
            </p>
            <div className="button-row">
              <Link className="button primary large" to={user ? '/dashboard' : '/signin'}>
                {user ? 'Continue your journey' : 'Start your journey'}
              </Link>
              <Link className="button large" to="/preview">
                <Play size={16} />
                Try a lesson
              </Link>
            </div>
            <div className="welcome-proof">
              <span>
                <Check size={15} />
                45 thoughtful daily lessons
              </span>
              <span>
                <Check size={15} />
                Your own pace
              </span>
              <span>
                <Check size={15} />
                No experience needed to begin
              </span>
            </div>
          </div>
          <AlgorithmPreview />
        </section>
        <section className="learning-promise">
          <span className="eyebrow">LESS MEMORIZING. MORE UNDERSTANDING.</span>
          <h2>A good explanation gives you a way to think.</h2>
          <div className="promise-grid">
            {[
              {
                icon: Lightbulb,
                title: 'Understand the why',
                text: 'Start with familiar things. Move cards by hand. Discover the logic before seeing code.',
              },
              {
                icon: Layers3,
                title: 'Make each step visible',
                text: 'Follow values, pointers, and the relevant code line. Step back whenever something feels unclear.',
              },
              {
                icon: Code2,
                title: 'Build it yourself',
                text: 'Try exactly three checkpoint questions per day. Run your JavaScript and learn from real failing cases.',
              },
            ].map(({ icon: Icon, title, text }) => (
              <article key={title}>
                <span className="feature-icon">
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="welcome-curriculum">
          <div>
            <span className="eyebrow">A PATH, NOT A DEADLINE</span>
            <h2>
              From numbered boxes
              <br />
              to connected ideas.
            </h2>
            <p>
              Seven phases connect the fundamentals to searching, trees, graphs, and dynamic
              programming. Take a little longer when a concept needs it.
            </p>
            <Link className="text-button" to="/preview">
              Look inside the course <BookOpen size={16} />
            </Link>
            <div className="language-pills">
              {['Java', 'C++', 'C', 'Python'].map((lang) => (
                <span key={lang}>{lang}</span>
              ))}
            </div>
            <p className="micro muted">
              Four languages for visualization examples. JavaScript for browser coding practice.
            </p>
          </div>
          <div className="curriculum-lines">
            {phases.map((p, i) => (
              <div key={p.name}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <h3>{p.name}</h3>
                <small>{p.range}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="welcome-pattern">
          <BrainSymbol />
          <div>
            <span className="eyebrow">BUILD A THINKING TOOLBOX</span>
            <h2>
              Recognize the reason.
              <br />
              Then choose the pattern.
            </h2>
            <p>
              “This looks like sliding window” is a guess. “Only one value enters and one leaves” is
              a reason. Learn to explain why an approach fits, and when it will fail.
            </p>
          </div>
          <Link className="button primary" to="/signin">
            Learn with Google
          </Link>
        </section>
        <section className="welcome-close">
          <ShieldCheck size={24} />
          <h2>Your learning belongs to you.</h2>
          <p>
            Sign in with Google to keep your progress, notes, and assessments in your own account.
          </p>
          <Link className="button primary" to={user ? '/dashboard' : '/signin'}>
            {user ? 'Open your workspace' : 'Continue with Google'}
          </Link>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
function BrainSymbol() {
  return (
    <div className="pattern-symbol" aria-hidden="true">
      <span>[ ]</span>
      <span>why?</span>
      <span>✓</span>
    </div>
  );
}
export function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.97-3.38.97-2.6 0-4.81-1.76-5.6-4.12H3.06v2.59A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.4 13.93a6 6 0 0 1 0-3.86V7.48H3.06a10 10 0 0 0 0 9.04l3.34-2.59Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.79.51 3.82 1.51l2.86-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.48l3.34 2.59A5.98 5.98 0 0 1 12 5.95Z"
      />
    </svg>
  );
}
function returnPath(raw: string | null) {
  return raw?.startsWith('/') &&
    !raw.startsWith('//') &&
    !/[\\\r\n]/.test(raw) &&
    !raw.startsWith('/api/')
    ? raw
    : '/dashboard';
}
export function SignIn() {
  const auth = useAuth(),
    [params] = useSearchParams(),
    location = useLocation();
  const [remember, setRemember] = useState(false),
    [starting, setStarting] = useState(false);
  const expired = location.pathname === '/session-expired';
  if (auth.user) return <Navigate replace to={returnPath(params.get('returnTo'))} />;
  const error = params.get('error');
  return (
    <div className="auth-page">
      <div className="auth-top">
        <Logo />
        <div>
          <ThemeSelect />
          <span className="developer-credit">
            Developed by <strong>Hemanth</strong>
          </span>
        </div>
      </div>
      <main className="auth-layout">
        <section className="auth-story">
          <Badge>
            <Lightbulb size={14} />
            UNDERSTAND. THEN IMPLEMENT.
          </Badge>
          <h1>
            One clear idea <br />
            can change <br />
            <em>how you solve.</em>
          </h1>
          <p>
            A patient place to learn, try, make mistakes, and try again. Your next lesson will be
            right where you left it.
          </p>
          <AlgorithmPreview />
          <div className="auth-story-footer">
            <span>01 · Learn the idea</span>
            <span>02 · Make it visible</span>
            <span>03 · Build it yourself</span>
          </div>
        </section>
        <section className="auth-card">
          <div className="auth-card-inner">
            <span className="auth-logo-tile">
              <img src="/logo.svg" alt="" width="46" height="46" />
            </span>
            <span className="eyebrow">YOUR OWN LEARNING SPACE</span>
            <h2>{expired ? 'Let’s pick up where you left off.' : 'Welcome to your next step.'}</h2>
            <p>
              {expired
                ? 'Your session ended. Sign in again to return to your lesson and saved work.'
                : 'Sign in with Google to start your journey or continue learning. One account, all your progress.'}
            </p>
            {error && (
              <div className="notice warning" role="alert">
                {error === 'cancelled'
                  ? 'Google sign-in was cancelled. You can try again whenever you’re ready.'
                  : 'Google sign-in could not finish. Check that cookies are enabled, then try again.'}
              </div>
            )}
            {auth.error && (
              <div className="notice warning" role="alert">
                {auth.error}
              </div>
            )}
            <button
              className="google-button"
              disabled={auth.loading || !auth.configured || starting}
              onClick={() => {
                setStarting(true);
                window.location.assign(
                  `/api/auth/google?remember=${remember ? '1' : '0'}&returnTo=${encodeURIComponent(returnPath(params.get('returnTo')))}`,
                );
              }}
            >
              <GoogleMark />
              {starting ? 'Opening Google…' : 'Continue with Google'}
            </button>
            <label className="remember-label">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span>Keep me signed in for up to 30 days</span>
            </label>
            <p className="auth-security">
              <ShieldCheck size={16} />
              Your Google password stays with Google.
            </p>
            {!auth.loading && !auth.configured && (
              <div className="configuration-note" role="status">
                <strong>Google sign-in needs setup.</strong>
                <p>
                  The site owner must configure Google OAuth and the database. Follow{' '}
                  <code>GOOGLE_SETUP.md</code> in this project.
                </p>
                <details>
                  <summary>Configuration needed</summary>
                  <ul>
                    {auth.missing.map((key) => (
                      <li key={key}>{key}</li>
                    ))}
                  </ul>
                </details>
              </div>
            )}
            <div className="auth-divider" />
            <p className="auth-small">
              New here? Your account is created automatically when you first continue with Google.
            </p>
            <Link className="text-button" to="/preview">
              Explore a public lesson first <BookOpen size={15} />
            </Link>
            <div className="auth-legal">
              By continuing, you agree to the <Link to="/terms">Terms</Link> and acknowledge the{' '}
              <Link to="/privacy">Privacy Policy</Link>.
            </div>
            <Link className="text-button" to="/recovery">
              Having trouble with your Google account?
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
export function AuthComplete() {
  const auth = useAuth(),
    [params] = useSearchParams();
  if (auth.loading)
    return (
      <div className="auth-loading" role="status">
        Checking your Google session…
      </div>
    );
  if (auth.user) return <Navigate replace to={returnPath(params.get('returnTo'))} />;
  return <Navigate replace to="/signin?error=failed" />;
}
const experiences = [
  'Beginner',
  'Familiar with programming',
  'Familiar with basic DSA',
  'Intermediate',
  'Preparing for interviews',
];
export const goals = [
  'Logic building',
  'Interview preparation',
  'Competitive programming',
  'Pattern recognition',
  'GATE preparation',
  'Complete DSA mastery',
];
export function Onboarding() {
  const auth = useAuth(),
    p = useProfile(),
    patch = useStore((s) => s.patch),
    navigate = useNavigate(),
    { setTheme } = useTheme();
  const [step, setStep] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [username, setUsername] = useState(auth.user?.username ?? ''),
    [available, setAvailable] = useState<string>(''),
    [legacy] = useState(legacyProfiles);
  useEffect(() => {
    if (!username.trim()) {
      setAvailable('Optional — you can choose one later.');
      return;
    }
    const id = setTimeout(() => {
      void api<{ available: boolean }>('/account/username?value=' + encodeURIComponent(username))
        .then((result) =>
          setAvailable(result.available ? 'Username available.' : 'Choose another username.'),
        )
        .catch(() => setAvailable('Use 3–30 letters, numbers, or underscores.'));
    }, 450);
    return () => clearTimeout(id);
  }, [username]);
  if (p.onboardingComplete && !busy) return <Navigate replace to={`/learn/${p.currentDay}`} />;
  const finish = async () => {
    setBusy(true);
    setError('');
    try {
      if (username.trim())
        await api('/account', {
          method: 'PATCH',
          body: { username: username.trim().toLowerCase() },
        });
      patch({ onboardingComplete: true });
      await flushProgress();
      setTheme(p.theme);
      navigate(`/learn/${p.currentDay}`, { replace: true });
    } catch (e) {
      patch({ onboardingComplete: false });
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="public-page">
      <div className="auth-top">
        <Logo />
        <div>
          <ThemeSelect />
          <span className="developer-credit">
            Developed by <strong>Hemanth</strong>
          </span>
          <button
            className="text-button"
            onClick={() => void auth.signOut().catch((e) => setError(e.message))}
          >
            Sign out
          </button>
        </div>
      </div>
      <main className="onboarding-main">
        <div className="onboarding-heading">
          <Badge>YOUR JOURNEY, YOUR WAY</Badge>
          <h1>Welcome, {p.name.split(' ')[0]}.</h1>
          <p>A few small choices will make this space feel like yours.</p>
        </div>
        <div className="onboarding-progress" aria-label={`Onboarding step ${step + 1} of 5`}>
          {[
            'Your starting point',
            'Your language',
            'Your goal',
            'Your rhythm',
            'Your next step',
          ].map((label, i) => (
            <button
              key={label}
              className={i === step ? 'active' : i < step ? 'done' : ''}
              onClick={() => setStep(i)}
            >
              <span>{i < step ? <Check size={14} /> : i + 1}</span>
              {label}
            </button>
          ))}
        </div>
        <section className="onboarding-card">
          {step === 0 && (
            <>
              <span className="eyebrow">FIRST, MEET YOURSELF WHERE YOU ARE</span>
              <h2>How much have you explored?</h2>
              <p>
                You can start from any day. Familiar topics won’t be falsely marked as mastered.
              </p>
              <div className="choice-grid">
                {experiences.map((value) => (
                  <button
                    className={`onboarding-choice ${p.experience === value ? 'selected' : ''}`}
                    key={value}
                    onClick={() => patch({ experience: value })}
                  >
                    {value}
                    {p.experience === value && <CheckCircle2 size={18} />}
                  </button>
                ))}
              </div>
              <label className="field-label">
                Your name
                <input
                  value={p.name}
                  maxLength={40}
                  onChange={(e) => patch({ name: e.target.value || 'Learner' })}
                />
              </label>
              <label className="field-label">
                Choose a username (optional)
                <input
                  value={username}
                  maxLength={30}
                  autoComplete="nickname"
                  onChange={(e) => setUsername(e.target.value)}
                />
                <span className="micro muted" aria-live="polite">
                  {available}
                </span>
              </label>
            </>
          )}
          {step === 1 && (
            <>
              <span className="eyebrow">ONE IDEA, DIFFERENT WAYS TO WRITE IT</span>
              <h2>Which language feels familiar?</h2>
              <p>
                This changes the visualization examples. Browser coding practice currently runs
                JavaScript.
              </p>
              <div className="language-choices">
                {[
                  ['java', 'Java'],
                  ['cpp', 'C++'],
                  ['c', 'C'],
                  ['python', 'Python'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    className={`onboarding-choice ${p.language === id ? 'selected' : ''}`}
                    onClick={() => patch({ language: id as typeof p.language })}
                  >
                    <Code2 size={23} />
                    {label}
                    {p.language === id && <Check size={17} />}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <span className="eyebrow">GIVE YOUR PRACTICE A PURPOSE</span>
              <h2>What are you working toward?</h2>
              <p>Choose as many goals as you like.</p>
              <div className="choice-grid">
                {goals.map((goal) => (
                  <button
                    key={goal}
                    className={`onboarding-choice ${p.goals.includes(goal) ? 'selected' : ''}`}
                    onClick={() =>
                      patch({
                        goals: p.goals.includes(goal)
                          ? p.goals.filter((g) => g !== goal)
                          : [...p.goals, goal],
                      })
                    }
                  >
                    {goal}
                    {p.goals.includes(goal) && <Check size={17} />}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <span className="eyebrow">CONSISTENCY OVER SPEED</span>
              <h2>Find a comfortable rhythm.</h2>
              <p>
                The recommended plan is 90 minutes daily. You can pause, extend a topic, and change
                these preferences later.
              </p>
              <div className="two-col">
                <label className="field-label">
                  Daily study minutes
                  <input
                    type="number"
                    min="30"
                    max="240"
                    value={p.dailyMinutes}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (n >= 30 && n <= 240) patch({ dailyMinutes: n });
                    }}
                  />
                </label>
                <label className="field-label">
                  Start time
                  <input
                    type="time"
                    value={p.startTime}
                    onChange={(e) => {
                      if (e.target.value) patch({ startTime: e.target.value });
                    }}
                  />
                </label>
              </div>
              <label className="field-label">
                Time zone
                <select value={p.timeZone} onChange={(e) => patch({ timeZone: e.target.value })}>
                  {[
                    ...new Set([
                      p.timeZone,
                      Intl.DateTimeFormat().resolvedOptions().timeZone,
                      'Asia/Kolkata',
                      'UTC',
                      'America/New_York',
                      'America/Los_Angeles',
                      'Europe/London',
                      'Asia/Singapore',
                    ]),
                  ].map((tz) => (
                    <option key={tz}>{tz}</option>
                  ))}
                </select>
              </label>
              <label className="toggle-label">
                <div>
                  <strong>Simple explanations first</strong>
                  <p>Familiar examples before new technical terms.</p>
                </div>
                <input
                  type="checkbox"
                  checked={p.simple}
                  onChange={(e) => patch({ simple: e.target.checked })}
                />
              </label>
            </>
          )}
          {step === 4 && (
            <>
              <span className="eyebrow">YOUR FIRST SMALL STEP</span>
              <h2>Where would you like to begin?</h2>
              <label className="field-label">
                Starting day
                <select
                  value={p.currentDay}
                  onChange={(e) => patch({ currentDay: Number(e.target.value) })}
                >
                  {lessons.map((l) => (
                    <option value={l.day} key={l.day}>
                      Day {l.day} · {l.title}
                    </option>
                  ))}
                </select>
              </label>
              <p className="muted">
                Earlier lessons stay uncompleted. Each day’s three-question checkpoint can help you
                check what you understand.
              </p>
              {legacy.length > 0 && (
                <div className="legacy-import">
                  <h3>Keep your earlier learning.</h3>
                  <p>
                    We found local records from the previous website. Import only your own record
                    into this Google account.
                  </p>
                  {legacy.map((profile) => (
                    <button
                      className="button"
                      key={profile.id}
                      onClick={() => {
                        useStore.getState().importProgress(profile);
                        setError(
                          'Your local record was merged. Finish to save it to this account.',
                        );
                      }}
                    >
                      <BookOpen size={16} />
                      Import {profile.name}’s previous progress
                    </button>
                  ))}
                </div>
              )}
              <div className="journey-summary">
                <strong>
                  {p.dailyMinutes} minutes · {p.startTime} · {p.timeZone}
                </strong>
                <span>{p.goals.join(' · ') || 'Learn at your own pace'}</span>
                <span>
                  Start with Day {p.currentDay} · {getLesson(p.currentDay).title}
                </span>
              </div>
            </>
          )}
          {error && (
            <div className="notice" role="status">
              {error}
            </div>
          )}
          <div className="onboarding-actions">
            <button
              className="button"
              disabled={step === 0 || busy}
              onClick={() => setStep(step - 1)}
            >
              Previous
            </button>
            <span>{step + 1} of 5</span>
            {step < 4 ? (
              <button className="button primary" onClick={() => setStep(step + 1)}>
                Continue
              </button>
            ) : (
              <button className="button primary" disabled={busy} onClick={() => void finish()}>
                {busy ? 'Saving your plan…' : 'Start my journey'}
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
export function PublicPreview() {
  const [day, setDay] = useState(3);
  const l = getLesson(day);
  return (
    <div className="public-page">
      <PublicHeader />
      <main className="public-preview">
        <Badge>PUBLIC LESSON PREVIEW</Badge>
        <h1>A small idea, explained clearly.</h1>
        <p className="muted">
          Explore without an account. Sign in to save personal progress, assessments, and notes.
        </p>
        <label className="field-label">
          Choose a lesson
          <select value={day} onChange={(e) => setDay(Number(e.target.value))}>
            {lessons.map((l) => (
              <option value={l.day} key={l.day}>
                Day {l.day} · {l.title}
              </option>
            ))}
          </select>
        </label>
        <section className="panel">
          <span className="eyebrow">
            DAY {l.day} · {phases[l.phase].name}
          </span>
          <h2>{l.title}</h2>
          <div className="analogy-box">
            <Lightbulb size={22} />
            <p>{l.analogy}</p>
          </div>
          <p>{l.idea}</p>
          <h3>A concrete example</h3>
          <div className="example-box">{l.example}</div>
          <h3>Think it through</h3>
          <p>{l.manual}</p>
          <h3>A better approach</h3>
          <p>{l.better}</p>
          <p className="muted">{l.complexity}</p>
        </section>
        {l.algorithm && (
          <Suspense fallback={<p className="loading">Loading visualization…</p>}>
            <Visualizer key={day} initial={l.algorithm} />
          </Suspense>
        )}
        <div className="welcome-close">
          <h2>Make the next step your own.</h2>
          <Link className="button primary" to="/signin">
            Continue with Google
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
export function Legal({ kind }: { kind: 'privacy' | 'terms' | 'recovery' }) {
  const title =
    kind === 'privacy'
      ? 'Your learning, your privacy.'
      : kind === 'terms'
        ? 'A clear place to start.'
        : 'Help with Google sign-in.';
  return (
    <div className="public-page">
      <PublicHeader />
      <main className="legal-main">
        <span className="eyebrow">DSA MASTERY LAB</span>
        <h1>{title}</h1>
        {kind === 'privacy' ? (
          <>
            <h2>What the website stores</h2>
            <p>
              When you continue with Google, the server verifies your Google identity and stores
              your stable Google account identifier, display name, optional verified email, and
              profile image URL. It also stores your learning preferences, notes, code drafts,
              assessment history, study sessions, and progress in its PostgreSQL database.
            </p>
            <h2>Sessions and browser storage</h2>
            <p>
              Your Google password is handled by Google. The website uses an HttpOnly session
              cookie, with a 12-hour server expiry unless you choose to remain signed in for up to
              30 days. Theme preference is stored in this browser. Unfinished timer seconds are
              temporarily stored in this tab. Legacy local learning records are not silently
              uploaded; you choose whether to import them.
            </p>
            <h2>Who can access the record</h2>
            <p>
              The API returns a learning record only to its authenticated account. The website owner
              and infrastructure operators may have administrative database access. Google processes
              sign-in under its own privacy policy, and your hosting and database providers process
              the requests needed to operate the website. No advertising or analytics service is
              configured in this codebase.
            </p>
            <h2>Export and deletion</h2>
            <p>
              Export your record from account settings. You can delete your account after a recent
              Google sign-in and typed confirmation. Deletion removes its active database record and
              sessions; infrastructure backups may retain earlier copies according to the operator’s
              backup policy. Contact the person operating your deployment for backup retention and
              privacy questions.
            </p>
            <a
              className="text-button"
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noreferrer"
            >
              Google’s Privacy Policy
            </a>
          </>
        ) : kind === 'terms' ? (
          <>
            <h2>Learn by trying</h2>
            <p>
              This website provides educational explanations, code examples, visualizations, and
              personal progress tracking. A score reflects the supplied checks, and does not certify
              mastery, interview readiness, or the correctness of all possible inputs.
            </p>
            <h2>Use your own account</h2>
            <p>
              Sign in with your own Google account. Keep notes and code relevant to learning. Do not
              use the code runner for code you do not understand or trust, and do not try to access
              another learner’s data.
            </p>
            <h2>Your choices</h2>
            <p>
              You can change your learning preferences, export progress, sign out, or delete your
              account in settings. Children should use this learning resource with appropriate
              parent or teacher guidance and an eligible Google account.
            </p>
            <h2>External practice</h2>
            <p>
              LeetCode links open a separate service. Acceptance statuses here are self-reported.
              Its own terms apply on that service. Questions about this deployment should go to the
              person operating it.
            </p>
          </>
        ) : (
          <>
            <h2>Your account is managed by Google.</h2>
            <p>
              DSA Mastery Lab uses Google sign-in only. There is no separate website password to
              reset. If you cannot sign in to Google, use Google’s official recovery process.
            </p>
            <a
              className="button primary"
              href="https://accounts.google.com/signin/recovery"
              target="_blank"
              rel="noreferrer"
            >
              Open Google Account Recovery
            </a>
            <h2>If Google opens but this website cannot finish</h2>
            <p>
              Allow necessary cookies, try signing in again, and check that you are using the
              correct Google account. If the website says configuration is needed, its owner must
              complete the Google OAuth setup.
            </p>
            <Link className="button" to="/signin">
              Return to sign-in
            </Link>
          </>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
