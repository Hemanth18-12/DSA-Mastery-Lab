import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  Clock3,
  Code2,
  Lightbulb,
  LockKeyhole,
  Play,
  Sparkles,
  Target,
  CalendarDays,
  Flame,
  Layers3,
  ChevronDown,
  Pause,
  Brain,
  CheckCheck,
} from 'lucide-react';
import { lessons, phases, getLesson } from './core/curriculum';
import { covered, metrics, missingPrerequisites, revisionDue } from './core/progress';
import { useProfile, useStore } from './store';
import { Badge, Empty, PageIntro, SearchField, StatusIcon, useApp, time } from './ui';
const Visualizer = lazy(() => import('./Visualizer'));
import Assessment from './Assessment';
const Implementation = lazy(() => import('./Implementation'));
const lessonTabs = [
  'Understand',
  'Think it through',
  'Build logic',
  'Visualize',
  'Implement',
  'Practice',
  'Review & continue',
];
export function Dashboard() {
  const p = useProfile(),
    m = metrics(p),
    current = getLesson(p.currentDay),
    due = revisionDue(p),
    { running, toggleTimer, seconds } = useApp();
  const objectives = [
    'Explain the idea in your own words',
    'Walk through a small example by hand',
    'Try the three-question checkpoint',
  ];
  return (
    <>
      <PageIntro
        eyebrow="YOUR PERSONAL LEARNING SPACE"
        title={p.name === 'Learner' ? 'Big ideas. Small steps.' : `Let’s keep growing, ${p.name}.`}
        description="You don’t need to know it all. Just understand the next little thing."
        action={
          <Link to="/roadmap" className="button">
            <CalendarDays size={16} />
            View roadmap
          </Link>
        }
      />
      <div className="dashboard-grid">
        <div className="main-column">
          <section className="continue-card">
            <div className="continue-copy">
              <Badge>
                <span className="tiny-dot" />
                YOUR NEXT STEP
              </Badge>
              <div className="day-kicker">
                DAY {current.day.toString().padStart(2, '0')} / 45 <span>·</span>{' '}
                {phases[current.phase].name}
              </div>
              <h2>{current.title}</h2>
              <p>{current.analogy}</p>
              <div className="button-row">
                <Link className="button primary" to={`/learn/${current.day}`}>
                  <Play size={16} fill="currentColor" />
                  {p.status[current.day] ? 'Continue learning' : 'Start learning'}
                </Link>
                <span className="quiet-meta">
                  <Clock3 size={14} />
                  At your own pace
                </span>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="hero-grid" />
              <div className="hero-blocks">
                {[3, 7, 2, 9, 5].map((n, i) => (
                  <div className={`hero-block hero-block-${i}`} key={i}>
                    <span>{n}</span>
                    <small>{i}</small>
                  </div>
                ))}
              </div>
              <div className="hero-annotation">
                <i />
                make the idea visible
              </div>
            </div>
            <div className="continue-progress">
              <span>{m.complete} of 45 days covered</span>
              <div className="progress-track">
                <i style={{ width: `${(m.complete / 45) * 100}%` }} />
              </div>
              <span>{Math.round((m.complete / 45) * 100)}%</span>
            </div>
          </section>
          <div className="stats-grid">
            {[
              {
                icon: BookOpen,
                value: `${m.complete}`,
                label: 'Days covered',
                sub: `${45 - m.complete} still to explore`,
              },
              {
                icon: Code2,
                value: `${new Set(p.attempts.filter((a) => a.total > 0 && a.passed === a.total).map((a) => a.day)).size}`,
                label: 'Coding challenges passed',
                sub: 'Based on actual test runs',
              },
              {
                icon: Clock3,
                value: `${Math.floor(m.seconds / 60)}`,
                label: 'Minutes studied',
                sub: 'Saved study sessions',
              },
              {
                icon: Flame,
                value: `${m.streak}`,
                label: 'Day study streak',
                sub: 'At least 1 minute per day',
              },
            ].map(({ icon: Icon, value, label, sub }) => (
              <section className="stat-card" key={label}>
                <div className="stat-top">
                  <Icon size={18} />
                  <span>{label}</span>
                </div>
                <strong>{value}</strong>
                <p>{sub}</p>
              </section>
            ))}
          </div>
          <section className="panel learning-path">
            <div className="section-heading">
              <div>
                <span className="eyebrow">THE BIG PICTURE</span>
                <h2>Your learning path</h2>
              </div>
              <Link className="text-button" to="/roadmap">
                All 45 days <Layers3 size={15} />
              </Link>
            </div>
            <div className="phase-list">
              {phases.slice(0, 4).map((phase, i) => {
                const days = lessons.filter((l) => l.phase === i),
                  count = days.filter((l) => covered(p, l.day)).length;
                return (
                  <Link
                    to={`/roadmap?phase=${i}`}
                    className={`phase-row ${current.phase === i ? 'current-phase' : ''}`}
                    key={phase.name}
                  >
                    <span className="phase-icon" style={{ color: phase.color }}>
                      {i === 0 ? (
                        <Layers3 size={20} />
                      ) : i === 1 ? (
                        <SearchMini />
                      ) : i === 2 ? (
                        <Code2 size={20} />
                      ) : (
                        <Brain size={20} />
                      )}
                    </span>
                    <div>
                      <h3>{phase.name}</h3>
                      <span>
                        {phase.range} <b>·</b> {days.length} lessons
                      </span>
                    </div>
                    <div className="phase-row-right">
                      <span>
                        {count}/{days.length} covered
                      </span>
                      <div className="progress-track">
                        <i
                          style={{
                            width: `${(count / days.length) * 100}%`,
                            background: phase.color,
                          }}
                        />
                      </div>
                    </div>
                    {current.phase === i ? (
                      <Badge>Current phase</Badge>
                    ) : (
                      <span className="phase-state">Explore</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
          <section className="two-col">
            <Link className="discovery-card" to="/visualizer">
              <span className="feature-icon lavender">
                <Layers3 size={22} />
              </span>
              <h3>See the code come to life.</h3>
              <p>Move one step at a time. Watch the values, pointers, and code change together.</p>
              <span className="text-button">
                Open the visualizer <Play size={14} />
              </span>
            </Link>
            <Link className="discovery-card" to="/patterns">
              <span className="feature-icon mint">
                <Lightbulb size={22} />
              </span>
              <h3>Learn how to find an idea.</h3>
              <p>Understand why a pattern works, and when it doesn’t, before reaching for it.</p>
              <span className="text-button">
                Explore patterns <Brain size={15} />
              </span>
            </Link>
          </section>
        </div>
        <div className="right-column">
          <section className="panel today-panel">
            <div className="section-heading">
              <h2>Today’s focus</h2>
              <Target size={18} />
            </div>
            <div className="today-day">
              Day {current.day}
              <Badge tone="neutral">{p.simple ? 'Simple mode' : 'Standard mode'}</Badge>
            </div>
            <h3>{current.title}</h3>
            <ul className="objective-list">
              {objectives.map((o) => (
                <li key={o}>
                  <span className="small-outline" aria-hidden="true" />
                  {o}
                </li>
              ))}
            </ul>
            <div className="soft-divider" />
            <div className="timer-card">
              <div>
                <Clock3 size={16} />
                <span>Study session</span>
                <strong>{time(seconds)}</strong>
              </div>
              <button className={`button ${running ? '' : 'primary'}`} onClick={toggleTimer}>
                {running ? <Pause size={15} /> : <Play size={15} />}{' '}
                {running ? 'Pause timer' : 'Start a little session'}
              </button>
            </div>
            <p className="micro muted">Pause whenever you need. Learning isn’t a race.</p>
          </section>
          <section className="panel schedule-panel">
            <div className="section-heading">
              <h2>Your {p.dailyMinutes}-minute plan</h2>
              <CalendarDays size={17} />
            </div>
            <p className="micro muted">
              Starts at{' '}
              {new Date(`2000-01-01T${p.startTime}`).toLocaleTimeString([], {
                hour: 'numeric',
                minute: '2-digit',
              })}{' '}
              · adjustable in Settings
            </p>
            <div className="schedule-list">
              {[
                [`${Math.round(p.dailyMinutes / 9)} min`, 'Remember yesterday'],
                [`${Math.round((p.dailyMinutes * 2) / 9)} min`, 'Learn one new idea'],
                [`${Math.round((p.dailyMinutes * 2) / 9)} min`, 'Think, then code'],
                [`${Math.round(p.dailyMinutes / 3)} min`, 'Practice on your own'],
                [
                  `${p.dailyMinutes - (Math.round(p.dailyMinutes / 9) + 2 * Math.round((p.dailyMinutes * 2) / 9) + Math.round(p.dailyMinutes / 3))} min`,
                  'Reflect & save notes',
                ],
              ].map(([duration, title], i) => (
                <div key={title}>
                  <span className={`schedule-dot ${i === 1 ? 'pink' : ''}`} />
                  <div>
                    <h4>{title}</h4>
                    <span>{duration}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="tip-card">
            <Lightbulb size={20} />
            <span className="eyebrow">A LITTLE REMINDER</span>
            <p>“I don’t get it yet” is a perfectly good place to start.</p>
            <span>Try a smaller example. Move the cards yourself.</span>
          </section>
          <section className="panel">
            <div className="section-heading">
              <h3>Time for a revisit?</h3>
              <Bookmark size={17} />
            </div>
            {due.length ? (
              due.slice(0, 3).map((r) => (
                <Link key={r.day} className="revision-mini" to={`/learn/${r.day}`}>
                  Day {r.day} · {getLesson(r.day).title}
                </Link>
              ))
            ) : (
              <p className="muted">
                Revision suggestions appear after your first saved assessments.
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
function SearchMini() {
  return <Target size={20} />;
}
export function Roadmap() {
  const p = useProfile();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '',
    phase = params.get('phase') ?? 'all';
  const visible = lessons.filter(
    (l) =>
      (phase === 'all' || l.phase === Number(phase)) &&
      `${l.title} ${l.idea} ${l.day}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <PageIntro
        eyebrow="A PATH, NOT A DEADLINE"
        title="45 days of better thinking."
        description="Start anywhere. Take longer when you need to. Every day is another piece of the puzzle."
      />
      <div className="filter-bar">
        <SearchField
          value={query}
          onChange={(q) => setParams({ ...Object.fromEntries(params), q })}
        />
        <label className="inline-label">
          Phase
          <select
            value={phase}
            onChange={(e) => setParams({ ...Object.fromEntries(params), phase: e.target.value })}
          >
            <option value="all">All seven phases</option>
            {phases.map((p, i) => (
              <option key={p.name} value={i}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {phases.map((phase, i) => {
        const list = visible.filter((l) => l.phase === i);
        if (!list.length) return null;
        return (
          <section className="roadmap-phase" key={phase.name}>
            <div className="phase-section-heading">
              <span className="phase-tag" style={{ background: phase.color }} />
              <h2>{phase.name}</h2>
              <span>{phase.range}</span>
            </div>
            <div className="roadmap-grid">
              {list.map((l) => (
                <Link
                  className={`lesson-card ${p.currentDay === l.day ? 'current-lesson' : ''}`}
                  to={`/learn/${l.day}`}
                  key={l.day}
                >
                  <div className="lesson-card-top">
                    <span>DAY {String(l.day).padStart(2, '0')}</span>
                    <StatusIcon complete={covered(p, l.day)} />
                  </div>
                  <h3>{l.title}</h3>
                  <p>{l.analogy}</p>
                  <div className="lesson-card-bottom">
                    <Badge
                      tone={
                        covered(p, l.day)
                          ? 'green'
                          : p.status[l.day] === 'needs-revision'
                            ? 'amber'
                            : 'neutral'
                      }
                    >
                      {(p.status[l.day] ?? 'not-started').replaceAll('-', ' ')}
                    </Badge>
                    <BookOpen size={16} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      {!visible.length && (
        <Empty title="No matching lessons">Try a shorter search or choose a different phase.</Empty>
      )}
    </>
  );
}
export function Learn() {
  const { day: raw } = useParams();
  const day = Number(raw);
  const lesson = getLesson(day);
  const p = useProfile(),
    patch = useStore((s) => s.patch),
    { notify, endSession } = useApp();
  const step = p.lessonStep[lesson.day] ?? 0;
  const [manualVisible, setManualVisible] = useState(false);
  useEffect(() => {
    if (day < 1 || day > 45 || !Number.isInteger(day)) return;
    patch({
      currentDay: lesson.day,
      recentLessons: [
        lesson.day,
        ...useStore.getState().profiles[0].recentLessons.filter((d) => d !== lesson.day),
      ].slice(0, 8),
      status: {
        ...useStore.getState().profiles.find((x) => x.id === useStore.getState().active)!.status,
        [lesson.day]: p.status[lesson.day] ?? 'learning',
      },
    });
    setManualVisible(false);
  }, [day, lesson.day, patch]);
  if (day < 1 || day > 45 || !Number.isInteger(day))
    return (
      <Empty title="That lesson does not exist">
        <Link to="/roadmap">Choose a day from the roadmap.</Link>
      </Empty>
    );
  const setStep = (next: number) => patch({ lessonStep: { ...p.lessonStep, [lesson.day]: next } });
  const missing = lesson.requires.filter((d) => !covered(p, d));
  const bookmarked = p.bookmarks.includes(lesson.day);
  return (
    <>
      <div className="lesson-page-heading">
        <div>
          <span className="eyebrow">
            DAY {lesson.day} / 45 · {phases[lesson.phase].name.toUpperCase()}
          </span>
          <h1>{lesson.title}</h1>
          <p className="muted">One idea at a time. You set the pace.</p>
        </div>
        <div className="lesson-header-actions">
          <label>
            Example language
            <select
              aria-label="Lesson language"
              value={p.language}
              onChange={(e) => patch({ language: e.target.value as typeof p.language })}
            >
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
              <option value="python">Python</option>
            </select>
          </label>{' '}
          <button
            className={`button ${bookmarked ? 'pink-text' : ''}`}
            onClick={() =>
              patch({
                bookmarks: bookmarked
                  ? p.bookmarks.filter((d) => d !== lesson.day)
                  : [...p.bookmarks, lesson.day],
              })
            }
          >
            <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
            {bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
        </div>
      </div>
      {missing.length > 0 && (
        <details className="prerequisite-note">
          <summary>
            <Lightbulb size={15} />
            Helpful earlier lessons <ChevronDown size={14} />
          </summary>
          <p>
            You can continue now. If a new word feels unfamiliar, visit{' '}
            {missing.map((d, i) => (
              <span key={d}>
                {i > 0 ? ', ' : ''}
                <Link to={`/learn/${d}`}>
                  Day {d}: {getLesson(d).title}
                </Link>
              </span>
            ))}
            .
          </p>
        </details>
      )}
      <div className="lesson-layout">
        <nav className="lesson-outline" aria-label="Lesson steps">
          <span className="eyebrow">YOUR LITTLE STEPS</span>
          {lessonTabs.map((name, i) => (
            <button key={name} className={step === i ? 'active' : ''} onClick={() => setStep(i)}>
              <span>{step > i ? <Check size={13} /> : i + 1}</span>
              {name}
            </button>
          ))}
          <div className="lesson-outline-tip">
            <Sparkles size={17} />
            <p>
              {p.simple
                ? 'Imagine it. Try it by hand. Then write the code.'
                : 'Explain your invariant, constraints, and correctness before coding.'}
            </p>
          </div>
        </nav>
        <div className="lesson-content" key={`${lesson.day}-${step}`}>
          <div className="lesson-step-label">
            STEP {step + 1} OF 7 <span>{lessonTabs[step]}</span>
          </div>
          {step === 0 && (
            <section className="lesson-reading">
              <Badge>
                <BookOpen size={13} />
                Let’s make this simple
              </Badge>
              <h2>{p.simple ? 'Start with something you know.' : 'The idea and its purpose'}</h2>
              {p.simple && (
                <div className="analogy-box">
                  <Lightbulb size={23} />
                  <p>{lesson.analogy}</p>
                </div>
              )}
              <p className="lesson-prose">{lesson.idea}</p>
              <h3>A small, concrete example</h3>
              <div className="example-box">{lesson.example}</div>
              <p className="muted">
                New to coding? A variable remembers a value, a loop repeats steps, and a condition
                asks a true-or-false question. Visit the{' '}
                <Link to="/notebook?glossary=1">plain-English glossary</Link> whenever you need it.
              </p>
            </section>
          )}
          {step === 1 && (
            <section className="lesson-reading">
              <Badge>
                <Brain size={13} />
                Think before you type
              </Badge>
              <h2>How would you do it by hand?</h2>
              <p className="lesson-prose">{lesson.example}</p>
              <label className="field-label">
                Write or sketch your idea.
                <textarea
                  rows={5}
                  placeholder="I would start by… Then I would…"
                  value={p.notes[`think-${day}`] ?? ''}
                  onChange={(e) =>
                    patch({ notes: { ...p.notes, [`think-${day}`]: e.target.value } })
                  }
                />
              </label>
              <button className="button" onClick={() => setManualVisible(!manualVisible)}>
                <Lightbulb size={16} />
                {manualVisible ? 'Hide the walkthrough' : 'Show a gentle walkthrough'}
              </button>
              {manualVisible && (
                <div className="analogy-box">
                  <p>{lesson.manual}</p>
                </div>
              )}
              <h3>What should you remember as you go?</h3>
              <p>
                Ask yourself: which values might change, which positions matter, and what tells me
                I’m finished? Try the example with physical cards or a few marks on paper.
              </p>
            </section>
          )}
          {step === 2 && (
            <section className="lesson-reading">
              <Badge>
                <Sparkles size={13} />
                From correct to efficient
              </Badge>
              <h2>Find the work you can avoid.</h2>
              <div className="approach-card">
                <span className="eyebrow">A SIMPLE START</span>
                <p>{lesson.slow}</p>
              </div>
              <div className="approach-card improved">
                <span className="eyebrow">A BETTER REASONED APPROACH</span>
                <p>{lesson.better}</p>
              </div>
              <h3>Turn the reasoning into steps.</h3>
              <ol className="algorithm-steps">
                {lesson.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <div className="complexity-box">
                <Clock3 size={20} />
                <div>
                  <h4>How the work grows</h4>
                  <p>{lesson.complexity}</p>
                </div>
              </div>
              <div className="edge-box">
                <CircleAlertMini />
                <div>
                  <h4>A small thing that can break the idea</h4>
                  <p>{lesson.edge}</p>
                </div>
              </div>
            </section>
          )}
          {step === 3 && (
            <>
              <div className="lesson-reading">
                <Badge>
                  <Play size={13} />
                  Make each operation visible
                </Badge>
                <h2>
                  {lesson.algorithm
                    ? 'A related algorithm, step by step.'
                    : 'Walk through your decision steps.'}
                </h2>
                <p>
                  {lesson.algorithm
                    ? 'This visual exercise shows a related supported algorithm. Its title and inputs identify exactly what is running; it does not execute your custom code.'
                    : 'Use the steps below to trace one small input. This topic currently uses a written walkthrough instead of a dedicated animation.'}
                </p>
              </div>
              {lesson.algorithm ? (
                <Suspense fallback={<p className="loading">Loading the visualizer…</p>}>
                  <Visualizer key={lesson.day} initial={lesson.algorithm} compact />
                </Suspense>
              ) : (
                <div className="manual-trace">
                  {lesson.steps.map((s, i) => (
                    <div key={s}>
                      <span>{i + 1}</span>
                      <p>{s}</p>
                    </div>
                  ))}
                  <div className="example-box">{lesson.manual}</div>
                </div>
              )}
            </>
          )}
          {step === 4 && (
            <Suspense fallback={<p className="loading">Opening the implementation workspace…</p>}>
              <Implementation key={lesson.day} lesson={lesson} />
            </Suspense>
          )}
          {step === 5 && <Assessment key={`${lesson.day}-${p.id}`} lesson={lesson} />}
          {step === 6 && (
            <section className="lesson-reading">
              <Badge>
                <CheckCheck size={14} />
                Make it stick
              </Badge>
              <h2>Close the lesson. Explain the idea.</h2>
              <p>
                Imagine teaching a friend who has never heard of this topic. Use a small example,
                explain your steps, and say why they work.
              </p>
              <label className="field-label">
                Your short revision note
                <textarea
                  rows={5}
                  placeholder="The main idea is… It works when… I need to watch out for…"
                  value={p.notes[lesson.day] ?? ''}
                  onChange={(e) => patch({ notes: { ...p.notes, [lesson.day]: e.target.value } })}
                />
              </label>
              <div className="button-row">
                <button
                  className="button primary"
                  onClick={() => {
                    patch({ status: { ...p.status, [lesson.day]: 'covered' } });
                    notify(
                      'Marked as covered. Reading is progress; mastery takes repeated independent practice.',
                    );
                  }}
                >
                  <CheckCircle2 size={16} />
                  Mark as covered
                </button>
                <button
                  className="button"
                  onClick={() => {
                    patch({ status: { ...p.status, [lesson.day]: 'needs-revision' } });
                    notify('Added to your revision list.');
                  }}
                >
                  Revisit later
                </button>
                <button
                  className="text-button"
                  onClick={() => {
                    patch({ status: { ...p.status, [lesson.day]: 'deferred' } });
                    notify('Deferred. Your earlier progress is saved.');
                  }}
                >
                  Defer this topic
                </button>
              </div>
              <p className="micro muted">
                Covered means you have studied it. The website does not automatically label a topic
                mastered.
              </p>
              <h3>Ready for outside practice?</h3>
              <p>
                LeetCode exercises unlock after their prerequisites are covered and you have
                submitted a checkpoint for each one.
              </p>
              <Link className="button" to="/leetcode">
                <Code2 size={16} />
                Check eligible questions
              </Link>
            </section>
          )}
          <div className="lesson-bottom-nav">
            <button className="button" disabled={step === 0} onClick={() => setStep(step - 1)}>
              Previous step
            </button>
            <span>{step + 1} / 7</span>
            {step < 6 ? (
              <button className="button primary" onClick={() => setStep(step + 1)}>
                Next step
              </button>
            ) : (
              <Link
                className="button primary"
                to={lesson.day < 45 ? `/learn/${lesson.day + 1}` : '/analytics'}
              >
                {lesson.day < 45 ? 'Next topic' : 'View your progress'}
              </Link>
            )}
          </div>
        </div>
      </div>
      <div className="topic-navigation">
        <Link to={lesson.day > 1 ? `/learn/${lesson.day - 1}` : '/roadmap'} className="text-button">
          {lesson.day > 1 ? 'Previous topic' : 'Back to roadmap'}
        </Link>
        <button className="text-button" onClick={() => setStep(0)}>
          Revise again
        </button>
        <button className="text-button" onClick={endSession}>
          End study session
        </button>
      </div>
    </>
  );
}
function CircleAlertMini() {
  return <Lightbulb size={20} />;
}
export function ExercisePage({
  mode = 'practice',
}: {
  mode?: 'practice' | 'assessment' | 'playground';
}) {
  const p = useProfile();
  const [selected, setSelected] = useState(p.currentDay);
  return (
    <>
      <PageIntro
        eyebrow={mode === 'playground' ? 'YOUR BROWSER IS THE PLAYGROUND' : 'LEARN BY DOING'}
        title={
          mode === 'assessment'
            ? 'A checkpoint, not a judgment.'
            : mode === 'playground'
              ? 'Think it. Code it. Test it.'
              : 'Small problems. Real understanding.'
        }
        description={
          mode === 'playground'
            ? 'Run JavaScript right here. View Java, C, C++, and Python algorithm examples in the Visualizer.'
            : 'Choose a topic, explain the idea, and test your own implementation. All attempts stay in your history.'
        }
      />
      <div className="filter-bar">
        <label className="inline-label">
          Choose a lesson
          <select
            aria-label="Practice lesson"
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
          >
            {lessons.map((l) => (
              <option key={l.day} value={l.day}>
                Day {l.day} · {l.title}
              </option>
            ))}
          </select>
        </label>
        <Link className="text-button" to={`/learn/${selected}`}>
          Review this lesson <BookOpen size={15} />
        </Link>
      </div>
      <Assessment key={`${selected}-${p.id}`} lesson={getLesson(selected)} />
    </>
  );
}
export function Leetcode() {
  const p = useProfile(),
    patch = useStore((s) => s.patch);
  const { notify } = useApp();
  return (
    <>
      <PageIntro
        eyebrow="PRACTICE WHAT YOU HAVE ACTUALLY LEARNED"
        title="The right question, at the right time."
        description="Six curated LeetCode exercises. Complete each prerequisite lesson and submit its checkpoint before an exercise unlocks."
      />
      <div className="notice">
        <Code2 size={18} />
        <span>
          LeetCode results are self-reported. This website does not read your account or verify
          accepted submissions.
        </span>
      </div>
      <div className="problem-list">
        {importedProblems().map((problem) => {
          const missing = missingPrerequisites(p, problem.requires),
            locked = missing.length > 0;
          return (
            <section className="problem-card" key={problem.id}>
              <div className="problem-number">
                {locked ? <LockKeyhole size={20} /> : <Code2 size={20} />}
              </div>
              <div className="problem-info">
                <h3>
                  {problem.id}. {problem.title}{' '}
                  <Badge tone={problem.difficulty === 'Easy' ? 'green' : 'amber'}>
                    {problem.difficulty}
                  </Badge>
                </h3>
                <p>{problem.approach}</p>
                {locked ? (
                  <p className="micro">
                    Complete and assess:{' '}
                    {missing.map((d, i) => (
                      <span key={d}>
                        {i ? ', ' : ''}
                        <Link to={`/learn/${d}`}>Day {d}</Link>
                      </span>
                    ))}
                  </p>
                ) : (
                  <p className="success micro">
                    <Check size={13} />
                    Your prerequisites are ready.
                  </p>
                )}
              </div>
              <div className="problem-actions">
                {locked ? (
                  <Badge tone="neutral">Keep learning</Badge>
                ) : (
                  <>
                    <a
                      className="button small primary"
                      href={`https://leetcode.com/problems/${problem.slug}/`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open problem
                    </a>
                    <select
                      aria-label={`Progress for ${problem.title}`}
                      value={p.leetcode[problem.id] ?? ''}
                      onChange={(e) => {
                        const next = { ...p.leetcode };
                        if (e.target.value)
                          next[problem.id] = e.target.value as 'attempted' | 'accepted';
                        else delete next[problem.id];
                        patch({ leetcode: next });
                        notify('Self-reported result saved.');
                      }}
                    >
                      <option value="">Not attempted</option>
                      <option value="attempted">Attempted · self-reported</option>
                      <option value="accepted">Accepted · self-reported</option>
                    </select>
                  </>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
import { leetcode as importedProblemsData } from './core/progress';
const importedProblems = () => importedProblemsData;
export function Patterns() {
  const p = useProfile();
  const [query, setQuery] = useState('');
  const days = [
    5, 6, 7, 8, 10, 11, 12, 16, 17, 18, 19, 20, 22, 23, 24, 26, 27, 31, 33, 34, 35, 36, 37, 38, 39,
    40, 41, 42, 43, 44,
  ];
  const list = lessons.filter(
    (l) =>
      days.includes(l.day) && `${l.title} ${l.better}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <PageIntro
        eyebrow="YOUR THINKING TOOLBOX"
        title="Recognize the reason. Then the pattern."
        description="A keyword is a clue, not a proof. Ask what conditions make an approach valid."
      />
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder="Search patterns and conditions…"
      />
      <div className="patterns-grid">
        {list.map((l) => (
          <section className="pattern-card" key={l.day}>
            <div className="question-top">
              <Lightbulb size={20} />
              <Badge tone={covered(p, l.day) ? 'green' : 'neutral'}>
                {covered(p, l.day) ? 'Introduced' : 'Explore'}
              </Badge>
            </div>
            <h3>{l.title}</h3>
            <p>{l.better}</p>
            <details>
              <summary>When to be careful</summary>
              <p>{l.edge}</p>
              <p>
                <strong>Cost:</strong> {l.complexity}
              </p>
            </details>
            <Link className="button small" to={`/learn/${l.day}`}>
              Study the reasoning
            </Link>
          </section>
        ))}
      </div>
      {!list.length && <Empty title="No matching patterns">Try “window”, “tree”, or “sum”.</Empty>}
    </>
  );
}
