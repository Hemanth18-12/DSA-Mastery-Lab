import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  BookOpen,
  Check,
  Download,
  Lightbulb,
  MessageCircle,
  Printer,
  Send,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { lessons, getLesson, glossary } from './core/curriculum';
import { covered, metrics, revisionDue, tutorReply } from './core/progress';
import { useProfile, useStore } from './store';
import { Badge, Empty, PageIntro, SearchField, download, useApp } from './ui';
export function Notebook() {
  const p = useProfile(),
    patch = useStore((s) => s.patch),
    { notify } = useApp();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(''),
    [glossaryMode, setGlossaryMode] = useState(params.has('glossary')),
    [onlyBookmarks, setOnlyBookmarks] = useState(false),
    [open, setOpen] = useState<number[]>([]);
  const entries = lessons.filter(
    (l) =>
      (covered(p, l.day) || p.notes[l.day] || p.bookmarks.includes(l.day)) &&
      (!onlyBookmarks || p.bookmarks.includes(l.day)) &&
      `${l.title} ${p.notes[l.day] ?? ''}`.toLowerCase().includes(query.toLowerCase()),
  );
  const due = revisionDue(p);
  const exportNotes = () => {
    download(
      'my-dsa-notes.md',
      `# ${p.name}’s DSA revision notebook\n\n` +
        entries
          .map(
            (l) =>
              `## Day ${l.day}: ${l.title}\n\n${l.idea}\n\n### Core steps\n${l.steps.map((s) => '- ' + s).join('\n')}\n\n${l.complexity}\n\nWatch for: ${l.edge}\n\nPersonal note: ${p.notes[l.day] ?? ''}`,
          )
          .join('\n\n'),
      'text/markdown',
    );
  };
  return (
    <>
      <PageIntro
        eyebrow="YOUR IDEAS, KEPT CLOSE"
        title="A notebook that grows with you."
        description="Try recalling an idea before revealing your notes. Revision is remembering, not just rereading."
        action={
          <div className="button-row">
            <button className="button" onClick={exportNotes}>
              <Download size={15} />
              Markdown
            </button>
            <button
              className="button"
              onClick={() => {
                setOpen(entries.map((l) => l.day));
                requestAnimationFrame(() => window.print());
              }}
            >
              <Printer size={15} />
              Print / PDF
            </button>
          </div>
        }
      />
      <div className="tabs">
        <button className={!glossaryMode ? 'active' : ''} onClick={() => setGlossaryMode(false)}>
          Revision notes
        </button>
        <button className={glossaryMode ? 'active' : ''} onClick={() => setGlossaryMode(true)}>
          Plain-English glossary
        </button>
      </div>
      <div className="filter-bar">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder={glossaryMode ? 'Find a word…' : 'Search your notes…'}
        />
        {!glossaryMode && (
          <button
            className={`button ${onlyBookmarks ? 'pink-text' : ''}`}
            onClick={() => setOnlyBookmarks(!onlyBookmarks)}
          >
            <Bookmark size={15} />
            Bookmarks
          </button>
        )}
      </div>
      {glossaryMode ? (
        <div className="glossary-grid">
          {Object.entries(glossary)
            .filter(([key, value]) => `${key} ${value}`.toLowerCase().includes(query.toLowerCase()))
            .map(([key, value]) => (
              <section className="panel" key={key}>
                <h3>{key}</h3>
                <p>{value}</p>
              </section>
            ))}
        </div>
      ) : (
        <>
          {due.length > 0 && (
            <div className="notice">
              <BookOpen size={18} />
              <span>
                {due.length} topic{due.length === 1 ? ' is' : 's are'} ready for revision. Reminders
                follow approximately 1, 3, 7, and 14 days after an assessment.
              </span>
            </div>
          )}
          {entries.map((l) => {
            const visible = open.includes(l.day);
            return (
              <section className="note-card" key={l.day}>
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">DAY {l.day}</span>
                    <h2>{l.title}</h2>
                  </div>
                  <Badge tone={due.some((r) => r.day === l.day) ? 'amber' : 'neutral'}>
                    {due.some((r) => r.day === l.day)
                      ? 'Revision due'
                      : (p.status[l.day]?.replaceAll('-', ' ') ?? 'Personal bookmark')}
                  </Badge>
                </div>
                <p>Before opening: can you explain the main idea and one input that needs care?</p>
                <button
                  className="button small"
                  onClick={() =>
                    setOpen(visible ? open.filter((d) => d !== l.day) : [...open, l.day])
                  }
                >
                  {visible ? 'Hide notes' : 'I tried recalling it · reveal notes'}
                </button>
                {visible && (
                  <div className="note-body">
                    <p>{l.idea}</p>
                    <ol>
                      {l.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                    <p>
                      <strong>Cost:</strong> {l.complexity}
                    </p>
                    <p>
                      <strong>Watch for:</strong> {l.edge}
                    </p>
                    <label className="field-label">
                      Your own words
                      <textarea
                        rows={3}
                        value={p.notes[l.day] ?? ''}
                        onChange={(e) => patch({ notes: { ...p.notes, [l.day]: e.target.value } })}
                        placeholder="What helped it click?"
                      />
                    </label>
                    <div className="button-row">
                      <button
                        className="button small"
                        onClick={() => {
                          patch({ revised: { ...p.revised, [l.day]: new Date().toISOString() } });
                          notify('Revision date saved.');
                        }}
                      >
                        <Check size={15} />
                        Record a revision
                      </button>
                      <Link to={`/learn/${l.day}`} className="text-button">
                        Revisit the lesson
                      </Link>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
          {!entries.length && (
            <Empty title="Your notebook starts with your first idea">
              Cover a lesson, bookmark a topic, or save a personal note. It will appear here.
            </Empty>
          )}
        </>
      )}
    </>
  );
}
export function Mistakes() {
  const p = useProfile(),
    patch = useStore((s) => s.patch);
  const [filter, setFilter] = useState('open');
  const list = p.mistakes.filter(
    (m) => filter === 'all' || (filter === 'open' ? !m.resolved : m.resolved),
  );
  return (
    <>
      <PageIntro
        eyebrow="MISTAKES ARE USEFUL CLUES"
        title="Find the wobble. Fix the idea."
        description="Saved from your submitted checkpoints. A wrong answer is something specific to investigate, not a label on your ability."
      />
      <div className="filter-bar">
        <label className="inline-label">
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="open">Needs another look</option>
            <option value="resolved">Reviewed mistakes</option>
            <option value="all">All mistakes</option>
          </select>
        </label>
        <Badge tone="neutral">{p.mistakes.length} recorded</Badge>
      </div>
      {list.map((m) => (
        <section className="mistake-card" key={m.id}>
          <div className="section-heading">
            <div>
              <Badge tone="amber">{m.kind}</Badge>
              <h3>
                Day {m.day} · {getLesson(m.day).title}
              </h3>
            </div>
            <span className="micro muted">{new Date(m.date).toLocaleDateString()}</span>
          </div>
          <p>{m.detail}</p>
          <details>
            <summary>Your original answer</summary>
            <pre>{m.original}</pre>
          </details>
          <div className="button-row">
            <Link className="button small" to={`/learn/${m.day}`}>
              Review the idea
            </Link>
            <button
              className="text-button"
              onClick={() =>
                patch({
                  mistakes: p.mistakes.map((x) =>
                    x.id === m.id ? { ...x, resolved: !x.resolved } : x,
                  ),
                })
              }
            >
              {m.resolved ? 'Reopen for revision' : 'I reviewed this mistake'}
            </button>
          </div>
          <span className="micro muted">
            {p.mistakes.filter((x) => x.day === m.day && x.kind === m.kind).length} occurrence(s)
            for this topic and category
          </span>
        </section>
      ))}
      {!list.length && (
        <Empty
          title={
            p.mistakes.length ? 'Nothing in this filter' : 'Every mistake can teach you something'
          }
        >
          {p.mistakes.length
            ? 'Choose a different filter to see earlier records.'
            : 'Submit an assessment to get feedback. Useful mistakes will be saved here automatically.'}
        </Empty>
      )}
    </>
  );
}
export function Analytics() {
  const p = useProfile();
  const [day, setDay] = useState('all');
  const attempts = p.attempts.filter((a) => day === 'all' || a.day === Number(day));
  const m = metrics(p);
  const data = attempts.map((a, i) => ({ attempt: i + 1, score: a.score, day: a.day }));
  const logicAnswers = attempts.filter((a) => a.answers[1] !== null);
  const logic = logicAnswers.length
    ? Math.round(
        (logicAnswers.reduce((s, a) => s + a.marks[1], 0) / logicAnswers.length / 30) * 100,
      )
    : null;
  return (
    <>
      <PageIntro
        eyebrow="EVIDENCE, NOT GUESSWORK"
        title="See your own progress clearly."
        description="Every number comes from your saved sessions, submitted answers, or self-reported practice. No pretend achievements."
      />
      <div className="filter-bar">
        <label className="inline-label">
          Assessment topic
          <select value={day} onChange={(e) => setDay(e.target.value)}>
            <option value="all">All topics</option>
            {lessons.map((l) => (
              <option key={l.day} value={l.day}>
                Day {l.day} · {l.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="stats-grid">
        <section className="stat-card">
          <span className="muted">Days covered</span>
          <strong>
            {m.complete}
            <small> / 45</small>
          </strong>
          <p>Reading does not imply mastery</p>
        </section>
        <section className="stat-card">
          <span className="muted">Average checkpoint</span>
          <strong>
            {attempts.length
              ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
              : '—'}
            <small>{attempts.length ? ' / 100' : ''}</small>
          </strong>
          <p>{attempts.length ? `${attempts.length} saved attempt(s)` : 'Not enough data'}</p>
        </section>
        <section className="stat-card">
          <span className="muted">Logic question accuracy</span>
          <strong>
            {logic ?? '—'}
            <small>{logic !== null ? '%' : ''}</small>
          </strong>
          <p>{logic !== null ? 'Based on answered logic questions' : 'Not enough data'}</p>
        </section>
        <section className="stat-card">
          <span className="muted">LeetCode accepted</span>
          <strong>{Object.values(p.leetcode).filter((v) => v === 'accepted').length}</strong>
          <p>Self-reported results</p>
        </section>
      </div>
      <section className="panel chart-panel">
        <div className="section-heading">
          <div>
            <h2>Assessment history</h2>
            <p className="muted">Original scores stay visible when you try again.</p>
          </div>
          <BarChart3 size={20} />
        </div>
        {data.length >= 2 ? (
          <div className="score-chart">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="attempt"
                  stroke="var(--text-secondary)"
                  label={{
                    value: 'Saved attempt',
                    position: 'insideBottom',
                    offset: -10,
                    fill: 'var(--text-secondary)',
                  }}
                />
                <YAxis domain={[0, 100]} stroke="var(--text-secondary)" />
                <Tooltip
                  contentStyle={{
                    background: 'var(--card)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 8,
                  }}
                />
                <Line
                  type="linear"
                  dataKey="score"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ fill: 'var(--primary)', r: 4 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <Empty title="Not enough data for a trend">
            Submit at least two checkpoints to see how your scores change.
          </Empty>
        )}
      </section>
      <div className="two-col">
        <section className="panel">
          <h2>Your study sessions</h2>
          {p.sessions.length ? (
            <div className="activity-list">
              {p.sessions
                .slice(-8)
                .reverse()
                .map((s, i) => (
                  <div key={i}>
                    <span>{new Date(s.date).toLocaleDateString()}</span>
                    <strong>
                      {Math.floor(s.seconds / 60)}m {s.seconds % 60}s
                    </strong>
                  </div>
                ))}
            </div>
          ) : (
            <p className="muted">Start the timer, then end your session to save time here.</p>
          )}
        </section>
        <section className="panel">
          <h2>Topics worth another look</h2>
          {lessons.filter((l) => p.status[l.day] === 'needs-revision').length ? (
            lessons
              .filter((l) => p.status[l.day] === 'needs-revision')
              .map((l) => (
                <Link className="revision-mini" key={l.day} to={`/learn/${l.day}`}>
                  Day {l.day} · {l.title}
                </Link>
              ))
          ) : (
            <p className="muted">
              Revision suggestions appear when your assessment evidence shows a gap.
            </p>
          )}
          <p className="micro muted">
            Full pattern mastery is not inferred from one lesson or a single passing run.
          </p>
        </section>
      </div>
      <section className="panel attempt-table">
        <h2>All saved attempts</h2>
        {attempts.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Topic</th>
                  <th>Concept / 20</th>
                  <th>Logic / 30</th>
                  <th>Tests / 50</th>
                  <th>Total</th>
                  <th>Practice</th>
                </tr>
              </thead>
              <tbody>
                {attempts
                  .slice()
                  .reverse()
                  .map((a, i) => (
                    <tr key={i}>
                      <td>{new Date(a.date).toLocaleDateString()}</td>
                      <td>Day {a.day}</td>
                      {a.marks.map((mark, j) => (
                        <td key={j}>{mark}</td>
                      ))}
                      <td>{a.score}/100</td>
                      <td>{a.hinted ? 'Guided' : 'No recorded hint'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">There are no saved attempts yet.</p>
        )}
      </section>
    </>
  );
}
export function StudyGuide() {
  const p = useProfile(),
    patch = useStore((s) => s.patch);
  const [day, setDay] = useState(p.currentDay),
    [question, setQuestion] = useState(''),
    [hint, setHint] = useState(0),
    [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const ask = (value = question) => {
    if (!value.trim()) return;
    setMessages((list) => [
      ...list,
      { role: 'you', text: value },
      { role: 'guide', text: tutorReply(day, value, hint) },
    ]);
    setQuestion('');
    if (/hint|help|stuck/.test(value.toLowerCase())) {
      setHint(hint + 1);
      patch({ hints: { ...p.hints, [day]: (p.hints[day] ?? 0) + 1 } });
    }
  };
  return (
    <>
      <PageIntro
        eyebrow="A PATIENT STUDY COMPANION"
        title="Let’s untangle the idea."
        description="A built-in study guide with small hints and plain-English explanations. This is saved lesson guidance, not a live AI chatbot."
      />
      <div className="guide-layout">
        <section className="panel guide-context">
          <MessageCircle size={28} className="pink-text" />
          <h2>What are we learning?</h2>
          <label className="field-label">
            Current topic
            <select
              value={day}
              onChange={(e) => {
                setDay(Number(e.target.value));
                setHint(0);
                setMessages([]);
              }}
            >
              {lessons.map((l) => (
                <option key={l.day} value={l.day}>
                  Day {l.day} · {l.title}
                </option>
              ))}
            </select>
          </label>
          <p className="muted">
            Ask for an explanation, complexity, edge cases, or up to four progressive hints.
          </p>
          <div className="guide-prompts">
            {[
              'Explain it simply',
              'Give me a small hint',
              'What edge case should I check?',
              'Explain the time and space complexity',
              'Explain in Telugu mixed with English',
            ].map((text) => (
              <button className="button" key={text} onClick={() => ask(text)}>
                {text}
              </button>
            ))}
          </div>
          <p className="micro muted">
            It does not inspect arbitrary code or claim code passed. Use Run all tests for execution
            results.
          </p>
        </section>
        <section className="panel guide-chat">
          <div className="source-header">
            <span>
              <Lightbulb size={16} /> YOUR STUDY GUIDE
            </span>
            <Badge tone="neutral">Works offline</Badge>
          </div>
          <div className="chat-messages" aria-live="polite">
            {!messages.length && (
              <div className="guide-welcome">
                <span className="feature-icon">
                  <Lightbulb size={25} />
                </span>
                <h2>Start with one small question.</h2>
                <p>
                  We can use an everyday example, think through the steps, or check a common
                  mistake.
                </p>
              </div>
            )}
            {messages.map((m, i) => (
              <div className={`chat-message ${m.role}`} key={i}>
                <span>{m.role === 'you' ? 'You' : 'Study guide'}</span>
                <p>{m.text}</p>
              </div>
            ))}
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask();
            }}
          >
            <label className="sr-only" htmlFor="guide-question">
              Ask the study guide
            </label>
            <input
              id="guide-question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="I’m stuck. Can I have a small clue?"
              maxLength={2000}
            />
            <button className="icon-button" type="submit" aria-label="Send question">
              <Send size={18} />
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
