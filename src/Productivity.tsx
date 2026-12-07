import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, BookOpen, Code2, Lightbulb, Search, X } from 'lucide-react';
import { getLesson, lessons } from './core/curriculum';
import { leetcode, revisionDue } from './core/progress';
import { useProfile } from './store';
export function GlobalSearch({ open, close }: { open: boolean; close: () => void }) {
  const p = useProfile(),
    [query, setQuery] = useState(''),
    input = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDivElement>(null),
    navigate = useNavigate();
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement;
    input.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'Tab') {
        const controls = dialog.current?.querySelectorAll<HTMLElement>('button,input,a');
        if (!controls?.length) return;
        const first = controls[0],
          last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      before?.focus();
    };
  }, [open]);
  if (!open) return null;
  const term = query.trim().toLowerCase();
  const matches = (text: string) => term.length > 0 && text.toLowerCase().includes(term);
  const results = [
    ...lessons
      .filter((l) => matches(`${l.title} ${l.idea}`))
      .map((l) => ({ label: l.title, kind: `Lesson · Day ${l.day}`, url: `/learn/${l.day}` })),
    ...leetcode
      .filter((problem) => matches(problem.title))
      .map((problem) => ({ label: problem.title, kind: 'Practice problem', url: '/leetcode' })),
    ...Object.entries(p.notes)
      .filter(([key, value]) => !key.startsWith('think-') && matches(value))
      .map(([key]) => ({
        label: `Your notes · ${getLesson(Number(key)).title}`,
        kind: 'Revision notebook',
        url: '/notebook',
      })),
    ...p.mistakes
      .filter((m) => matches(`${m.kind} ${m.detail}`))
      .map((m) => ({ label: m.kind, kind: `Mistake · Day ${m.day}`, url: '/mistakes' })),
    ...Object.entries(p.snippets)
      .filter(([name, code]) => matches(`${name} ${code}`))
      .map(([name]) => ({ label: name, kind: 'Saved code snippet', url: '/snippets' })),
  ].slice(0, 14);
  return (
    <div
      className="search-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className="search-dialog"
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
      >
        <h2 id="search-title" className="sr-only">
          Search your learning space
        </h2>
        <div className="search-dialog-input">
          <Search size={20} />
          <input
            ref={input}
            aria-label="Search all your learning"
            placeholder="Topics, patterns, notes, mistakes, saved code…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="icon-button" aria-label="Close search" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <div className="search-results">
          {!term ? (
            <p>Start typing to search your lessons and personal learning records.</p>
          ) : results.length ? (
            results.map((r, i) => (
              <button
                key={`${r.url}-${i}`}
                onClick={() => {
                  navigate(r.url);
                  close();
                }}
              >
                <span>
                  <strong>{r.label}</strong>
                  <small>{r.kind}</small>
                </span>
                <BookOpen size={16} />
              </button>
            ))
          ) : (
            <p>No results yet. Try a shorter word or a different description.</p>
          )}
        </div>
        <div className="search-dialog-footer">Esc to close · Tab to move between results</div>
      </div>
    </div>
  );
}
export function NotificationCenter() {
  const p = useProfile(),
    [open, setOpen] = useState(false);
  const due = revisionDue(p);
  const items = p.reminders
    ? [
        {
          title: `Your next little step: Day ${p.currentDay}`,
          body: `${getLesson(p.currentDay).title}. Your preferred study time is ${p.startTime} (${p.timeZone}).`,
          url: `/learn/${p.currentDay}`,
        },
        ...due
          .slice(0, 3)
          .map((r) => ({ title: `Revisit Day ${r.day}`, body: r.reason, url: `/learn/${r.day}` })),
        ...(p.mistakes.filter((m) => !m.resolved).length
          ? [
              {
                title: 'A mistake worth understanding',
                body: 'Take a look at your saved feedback and try a small example again.',
                url: '/mistakes',
              },
            ]
          : []),
      ]
    : [];
  useEffect(() => {
    if (!p.reminders) return;
    const check = () => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: p.timeZone,
        hour: '2-digit',
        minute: '2-digit',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour12: false,
      }).formatToParts(new Date());
      const get = (type: string) => parts.find((p) => p.type === type)?.value;
      const clock = `${get('hour')}:${get('minute')}`,
        date = `${get('year')}-${get('month')}-${get('day')}`;
      const key = `dsa-reminded-${p.id}`;
      if (clock === p.startTime && localStorage.getItem(key) !== date) {
        localStorage.setItem(key, date);
        new Notification('Time for a little DSA practice', {
          body: 'Your learning space is ready when you are.',
          icon: '/logo.svg',
        });
      }
    };
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [p.id, p.timeZone, p.startTime, p.reminders]);
  return (
    <div className="notification-wrap">
      <button
        className="icon-button"
        aria-label="Learning notifications"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Bell size={18} />
        {items.length > 0 && <span className="notification-dot" />}
      </button>
      {open && (
        <section className="notification-panel" aria-label="Learning notifications">
          <div>
            <h3>A few useful reminders</h3>
            <button
              className="icon-button"
              aria-label="Close notifications"
              onClick={() => setOpen(false)}
            >
              <X size={16} />
            </button>
          </div>
          {items.length ? (
            items.map((item, i) => (
              <Link key={i} to={item.url} onClick={() => setOpen(false)}>
                <Lightbulb size={17} />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.body}</small>
                </span>
              </Link>
            ))
          ) : (
            <p>Reminders are switched off. You can change this in Settings.</p>
          )}
          <p className="micro muted">Suggestions update while this website is open.</p>
        </section>
      )}
    </div>
  );
}
export function Snippets() {
  const p = useProfile();
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">YOUR OWN LITTLE TOOLBOX</span>
          <h1>Code worth keeping.</h1>
          <p>Save a solution from any coding challenge. It will stay with your account.</p>
        </div>
      </div>
      {Object.entries(p.snippets).length ? (
        Object.entries(p.snippets).map(([name, code]) => (
          <section className="panel snippet-card" key={name}>
            <h2>
              <Code2 size={19} />
              {name}
            </h2>
            <pre>
              <code>{code}</code>
            </pre>
            <button
              className="button small"
              onClick={() => void navigator.clipboard.writeText(code)}
            >
              Copy code
            </button>
          </section>
        ))
      ) : (
        <div className="empty-state">
          <Code2 size={28} />
          <h3>Your first useful snippet belongs here.</h3>
          <p>Open a coding challenge and choose Save code snippet.</p>
          <Link className="button" to="/playground">
            Open the coding playground
          </Link>
        </div>
      )}
    </>
  );
}
