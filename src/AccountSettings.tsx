import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, LogOut, ShieldCheck, Trash2, Upload, UserRound } from 'lucide-react';
import { api } from './api';
import { useAuth } from './Auth';
import { flushProgress, legacyProfiles, useProfile, useStore } from './store';
import { goals } from './PublicPages';
import { lessons } from './core/curriculum';
import { parseImport } from './core/progress';
import type { Profile } from './core/progress';
import { Badge, PageIntro, download, useApp } from './ui';
import { ThemeSelect, useTheme } from './theme';
type Session = {
  id: string;
  created_at: string;
  expires_at: string;
  user_agent: string;
  current: boolean;
};
export default function AccountSettings() {
  const auth = useAuth(),
    p = useProfile(),
    store = useStore(),
    { notify, endSession } = useApp(),
    navigate = useNavigate(),
    theme = useTheme();
  const file = useRef<HTMLInputElement>(null);
  const [username, setUsername] = useState(auth.user?.username ?? ''),
    [availability, setAvailability] = useState(''),
    [sessions, setSessions] = useState<Session[]>([]),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [confirm, setConfirm] = useState(''),
    [action, setAction] = useState<'reset' | 'delete' | null>(null),
    [legacy] = useState(legacyProfiles);
  const refreshSessions = () =>
    api<{ sessions: Session[] }>('/auth/sessions').then((data) => setSessions(data.sessions));
  useEffect(() => {
    void refreshSessions().catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (!username) {
      setAvailability('Optional. Your Google account is your sign-in.');
      return;
    }
    const timer = setTimeout(() => {
      void api<{ available: boolean }>('/account/username?value=' + encodeURIComponent(username))
        .then((data) =>
          setAvailability(
            data.available ? 'Username available.' : 'That username is taken or reserved.',
          ),
        )
        .catch(() => setAvailability('Use 3–30 letters, numbers, or underscores.'));
    }, 450);
    return () => clearTimeout(timer);
  }, [username]);
  const doAction = async (work: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const exportData = () =>
    download(
      'dsa-mastery-progress.json',
      JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), profile: p }, null, 2),
    );
  return (
    <>
      <PageIntro
        eyebrow="YOUR ACCOUNT. YOUR RHYTHM."
        title="Make room for the way you learn."
        description="Your learning record is saved to your Google account. Preferences and drafts return when you sign in again."
      />
      <div className="settings-grid">
        <section className="panel account-profile">
          <div className="account-identity">
            {auth.user?.avatarUrl ? (
              <img src={auth.user.avatarUrl} alt="" referrerPolicy="no-referrer" />
            ) : (
              <span className="account-avatar">
                <UserRound size={28} />
              </span>
            )}
            <div>
              <h2>{p.name}</h2>
              <p>{auth.user?.email ?? 'Google account connected'}</p>
              <Badge tone="green">
                <ShieldCheck size={12} />
                Google connected
              </Badge>
            </div>
          </div>
          <label className="field-label">
            Display name
            <input
              value={p.name}
              maxLength={40}
              onChange={(e) => store.patch({ name: e.target.value || 'Learner' })}
            />
          </label>
          <label className="field-label">
            Username (optional)
            <input
              value={username}
              autoComplete="nickname"
              maxLength={30}
              onChange={(e) => setUsername(e.target.value)}
            />
            <span className="micro muted" aria-live="polite">
              {availability}
            </span>
          </label>
          <button
            className="button small"
            disabled={busy}
            onClick={() =>
              void doAction(async () => {
                await api('/account', {
                  method: 'PATCH',
                  body: { username: username.trim() ? username.trim().toLowerCase() : null },
                });
                await auth.refresh();
                notify('Username updated. Google remains your sign-in method.');
              })
            }
          >
            Save username
          </button>
          <p className="micro muted">
            Joined {auth.user ? new Date(auth.user.createdAt).toLocaleDateString() : '—'}. Google
            manages your password and account recovery.
          </p>
          <a
            className="text-button"
            href="https://myaccount.google.com/connections"
            target="_blank"
            rel="noreferrer"
          >
            Manage your Google account connection
          </a>
        </section>
        <section className="panel">
          <h2>How you like to learn</h2>
          <label className="toggle-label">
            <div>
              <strong>Simple mode</strong>
              <p>Everyday examples before technical terms.</p>
            </div>
            <input
              type="checkbox"
              checked={p.simple}
              onChange={(e) => store.patch({ simple: e.target.checked })}
            />
          </label>
          <label className="field-label">
            Visualizer code language
            <select
              value={p.language}
              onChange={(e) => store.patch({ language: e.target.value as Profile['language'] })}
            >
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
              <option value="python">Python</option>
            </select>
          </label>
          <label className="field-label">
            Experience
            <select
              value={p.experience}
              onChange={(e) => store.patch({ experience: e.target.value })}
            >
              {[
                'Beginner',
                'Familiar with programming',
                'Familiar with basic DSA',
                'Intermediate',
                'Preparing for interviews',
              ].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <div className="field-label">
            <span>Study goals</span>
            <div className="goal-checks">
              {goals.map((goal) => (
                <label key={goal}>
                  <input
                    type="checkbox"
                    checked={p.goals.includes(goal)}
                    onChange={() =>
                      store.patch({
                        goals: p.goals.includes(goal)
                          ? p.goals.filter((g) => g !== goal)
                          : [...p.goals, goal],
                      })
                    }
                  />
                  {goal}
                </label>
              ))}
            </div>
          </div>
          <div className="field-label">
            <span>Theme</span>
            <ThemeSelect />
          </div>
          <button className="button small" onClick={() => store.patch({ focus: !p.focus })}>
            {p.focus ? 'Exit focus mode' : 'Enable focus mode'}
          </button>
        </section>
        <section className="panel">
          <h2>Your daily rhythm</h2>
          <div className="two-col">
            <label className="field-label">
              Study minutes per day
              <input
                type="number"
                min="30"
                max="240"
                value={p.dailyMinutes}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (n >= 30 && n <= 240) store.patch({ dailyMinutes: n });
                }}
              />
            </label>
            <label className="field-label">
              Preferred daily start
              <input
                type="time"
                value={p.startTime}
                onChange={(e) => {
                  if (e.target.value) store.patch({ startTime: e.target.value });
                }}
              />
            </label>
          </div>
          <label className="field-label">
            Time zone
            <select value={p.timeZone} onChange={(e) => store.patch({ timeZone: e.target.value })}>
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
              ].map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          </label>
          <label className="field-label">
            Continue from day
            <select
              aria-label="Continue from day"
              value={p.currentDay}
              onChange={(e) => store.patch({ currentDay: Number(e.target.value) })}
            >
              {lessons.map((l) => (
                <option key={l.day} value={l.day}>
                  Day {l.day} · {l.title}
                </option>
              ))}
            </select>
          </label>
          <p className="micro muted">
            Changing your starting point does not mark earlier topics completed.
          </p>
          <label className="toggle-label">
            <div>
              <strong>In-app reminders</strong>
              <p>Study, revision, and unfinished-topic suggestions.</p>
            </div>
            <input
              type="checkbox"
              checked={p.reminders}
              onChange={(e) => store.patch({ reminders: e.target.checked })}
            />
          </label>
          <button
            className="button small"
            onClick={() =>
              void doAction(async () => {
                if (!('Notification' in window))
                  throw new Error('Desktop notifications are unavailable in this browser.');
                const permission = await Notification.requestPermission();
                notify(
                  permission === 'granted'
                    ? 'Desktop reminders enabled while this website is open.'
                    : 'Desktop reminders were not enabled. In-app reminders still work.',
                );
              })
            }
          >
            Enable optional desktop reminders
          </button>
          <p className="micro muted">
            Reminders run while the website is open. No background or email notification service is
            configured.
          </p>
        </section>
        <section className="panel">
          <h2>Keep a copy of your work</h2>
          <p>
            Export your progress or merge an earlier export into this account. Existing attempts and
            notes are preserved unless you explicitly reset the course.
          </p>
          <div className="button-row">
            <button className="button primary" onClick={exportData}>
              <Download size={16} />
              Export JSON
            </button>
            <button className="button" onClick={() => file.current?.click()}>
              <Upload size={16} />
              Import JSON
            </button>
            <button
              className="button small"
              disabled={busy}
              onClick={() =>
                void doAction(async () => {
                  await flushProgress();
                  notify('Your latest changes are saved to your account.');
                })
              }
            >
              Save now
            </button>
          </div>
          <input
            hidden
            type="file"
            accept="application/json,.json"
            ref={file}
            onChange={async (e) => {
              const input = e.currentTarget,
                selected = input.files?.[0];
              if (!selected) return;
              await doAction(async () => {
                if (selected.size > 4000000) throw new Error('Use an export smaller than 4 MB.');
                const profile = parseImport(await selected.text());
                store.importProgress(profile);
                theme.setTheme(profile.theme);
                await flushProgress();
                notify('Progress merged into your Google account.');
              });
              input.value = '';
            }}
          />
          {legacy.length > 0 && (
            <details className="legacy-import">
              <summary>Import records from the earlier local website</summary>
              <p>Choose only your own local record. Nothing is uploaded until you choose Import.</p>
              {legacy.map((profile) => (
                <button
                  className="button small"
                  key={profile.id}
                  disabled={busy}
                  onClick={() =>
                    void doAction(async () => {
                      store.importProgress(profile);
                      await flushProgress();
                      notify('Earlier local progress merged.');
                    })
                  }
                >
                  Import {profile.name}
                </button>
              ))}
            </details>
          )}
          <p className="micro muted">
            The coding runner executes JavaScript. The other four languages are visualization
            examples. The study companion uses saved lesson guidance.
          </p>
        </section>
        <section className="panel">
          <div className="section-heading">
            <h2>Your signed-in devices</h2>
            <ShieldCheck size={20} />
          </div>
          {sessions.length ? (
            sessions.map((session) => (
              <div className="session-row" key={session.id}>
                <div>
                  <strong>{session.current ? 'This browser' : 'Another browser session'}</strong>
                  <p>
                    {session.user_agent || 'Browser'} · Signed in{' '}
                    {new Date(session.created_at).toLocaleDateString()}
                  </p>
                </div>
                {session.current ? (
                  <Badge tone="green">Current</Badge>
                ) : (
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() =>
                      void doAction(async () => {
                        await api('/auth/sessions/' + session.id, { method: 'DELETE' });
                        await refreshSessions();
                        notify('That session was signed out.');
                      })
                    }
                  >
                    Sign out
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="muted">Loading active sessions…</p>
          )}
          <div className="button-row">
            <button
              className="button"
              disabled={busy}
              onClick={() =>
                void doAction(async () => {
                  endSession();
                  await auth.signOut();
                  navigate('/');
                })
              }
            >
              <LogOut size={15} />
              Sign out
            </button>
            <button
              className="text-button"
              disabled={busy}
              onClick={() =>
                void doAction(async () => {
                  endSession();
                  await auth.signOut(true);
                  navigate('/');
                })
              }
            >
              Sign out from all devices
            </button>
          </div>
        </section>
        <section className="panel danger-zone">
          <h2>Fresh starts and account deletion</h2>
          <p>
            Export a copy before resetting learning records or deleting your account. These actions
            require a typed confirmation.
          </p>
          <div className="button-row">
            <button
              className="button"
              onClick={() => {
                setAction('reset');
                setConfirm('');
              }}
            >
              Reset course progress
            </button>
            <button
              className="text-button danger-text"
              onClick={() => {
                setAction('delete');
                setConfirm('');
              }}
            >
              <Trash2 size={15} />
              Delete account
            </button>
          </div>
          {action && (
            <div className="danger-confirm">
              <label className="field-label">
                Type {action === 'reset' ? 'RESET' : 'DELETE'} to confirm
                <input
                  aria-label="Account action confirmation"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </label>
              <div className="button-row">
                <button
                  className="button"
                  disabled={busy || confirm !== (action === 'reset' ? 'RESET' : 'DELETE')}
                  onClick={() =>
                    void doAction(async () => {
                      await flushProgress();
                      if (action === 'reset') {
                        const result = await api<{ profile: Profile; version: number }>(
                          '/account/reset',
                          { method: 'POST', body: { confirm } },
                        );
                        store.hydrate(result.profile, result.version);
                        setAction(null);
                        notify('Course progress reset. Your account and preferences remain.');
                      } else {
                        await api('/account', { method: 'DELETE', body: { confirm } });
                        store.clear();
                        await auth.refresh();
                        navigate('/');
                      }
                    })
                  }
                >
                  Confirm {action === 'reset' ? 'reset' : 'deletion'}
                </button>
                <button className="text-button" onClick={() => setAction(null)}>
                  Cancel
                </button>
              </div>
              {action === 'delete' && (
                <p className="micro muted">
                  Deletion needs a Google sign-in from the last 10 minutes.{' '}
                  <a href="/api/auth/google?returnTo=/settings">Sign in again first</a> if needed.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
      {error && (
        <div className="notice warning" role="alert">
          {error}
        </div>
      )}
    </>
  );
}
