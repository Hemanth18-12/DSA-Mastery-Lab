import { lazy, Suspense, useState } from 'react';
import { CheckCircle2, CircleAlert, Play, Send, Lightbulb, Eye } from 'lucide-react';
import type { Lesson } from './core/curriculum';
import { runCode } from './core/runner';
import type { RunResult } from './core/runner';
import { flushProgress, useProfile, useStore } from './store';
import { Badge, useApp } from './ui';
const Editor = lazy(() => import('./Editor'));
export const starter =
  'function solve(input) {\n  // Write your idea here.\n  // Return the result; do not just print it.\n  \n}';
export default function Assessment({ lesson }: { lesson: Lesson }) {
  const p = useProfile(),
    patch = useStore((s) => s.patch),
    { notify } = useApp();
  const draft = p.drafts[lesson.day] ?? { answers: [null, null], code: starter };
  const [submitted, setSubmitted] = useState(false);
  const [backup, setBackup] = useState<typeof draft | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [reveal, setReveal] = useState(false);
  const [hintText, setHintText] = useState('');
  const [customInput, setCustomInput] = useState(JSON.stringify(lesson.tests[0].input, null, 2));
  const [customResult, setCustomResult] = useState<RunResult | null>(null);
  const hints = p.hints[lesson.day] ?? 0;
  const update = (next: Partial<typeof draft>) => {
    setSubmitted(false);
    patch({ drafts: { ...p.drafts, [lesson.day]: { ...draft, ...next } } });
  };
  const run = async () => {
    setRunning(true);
    setResult(null);
    const r = await runCode(draft.code, lesson.tests);
    setResult(r);
    setRunning(false);
  };
  const submit = async () => {
    if (submitted) return;
    setSubmitted(true);
    const marks = [
      draft.answers[0] === lesson.quiz[0].answer ? 20 : 0,
      draft.answers[1] === lesson.quiz[1].answer ? 30 : 0,
      Math.round(
        (50 * (result?.results.filter((r) => r.passed).length ?? 0)) / lesson.tests.length,
      ),
    ];
    const total = marks.reduce((a, b) => a + b, 0);
    const date = new Date().toISOString();
    const attempt = {
      id: crypto.randomUUID(),
      day: lesson.day,
      date,
      score: total,
      marks,
      answers: draft.answers,
      passed: result?.results.filter((r) => r.passed).length ?? 0,
      total: lesson.tests.length,
      hinted: hints > 0,
      code: draft.code,
    };
    const mistakes = [...p.mistakes];
    lesson.quiz.forEach((q, i) => {
      if (draft.answers[i] !== null && draft.answers[i] !== q.answer)
        mistakes.push({
          id: crypto.randomUUID(),
          day: lesson.day,
          date,
          kind: i === 0 ? 'Concept understanding' : 'Logic building',
          detail: q.why,
          original: q.options[draft.answers[i]!],
          resolved: false,
        });
    });
    if (result && (result.error || result.results.some((r) => !r.passed))) {
      const failing = result.results.findIndex((r) => !r.passed);
      mistakes.push({
        id: crypto.randomUUID(),
        day: lesson.day,
        date,
        kind: result.error ? 'Code execution error' : 'Failed test case',
        detail:
          result.error ??
          `Check input ${JSON.stringify(lesson.tests[Math.max(0, failing)].input)}. Expected ${JSON.stringify(lesson.tests[Math.max(0, failing)].expected)}. ${lesson.edge}`,
        original: draft.code,
        resolved: false,
      });
    }
    patch({
      attempts: [...p.attempts, attempt],
      mistakes,
      status: {
        ...p.status,
        [lesson.day]:
          lesson.quiz.some(
            (question, i) => draft.answers[i] !== null && draft.answers[i] !== question.answer,
          ) ||
          result?.error ||
          result?.results.some((test) => !test.passed)
            ? 'needs-revision'
            : p.status[lesson.day] === 'covered'
              ? 'covered'
              : 'practising',
      },
    });
    setScore(total);
    setFeedback(true);
    try {
      await flushProgress();
      notify('Attempt saved to your account. You can revise and try again.');
    } catch {
      notify('Your attempt is still in this tab. Check the save message and retry.');
    }
  };
  const hint = () => {
    patch({ hints: { ...p.hints, [lesson.day]: hints + 1 } });
    setHintText(hints === 0 ? lesson.analogy : hints === 1 ? lesson.manual : lesson.better);
  };
  const runCustom = async () => {
    try {
      const input = JSON.parse(customInput);
      setRunning(true);
      setCustomResult(await runCode(draft.code, [{ input, expected: null }]));
    } catch {
      setCustomResult({
        results: [],
        logs: [],
        error: 'Use valid JSON, such as [2, 3] or {"n": 4}.',
      });
    } finally {
      setRunning(false);
    }
  };
  return (
    <div className="assessment">
      <div className="section-heading">
        <div>
          <span className="eyebrow">A SMALL CHECKPOINT</span>
          <h2>Three questions. Your own thinking.</h2>
          <p className="muted">
            Understanding · 20 marks &nbsp; Logic · 30 marks &nbsp; Coding tests · 50 marks
          </p>
        </div>
        <Badge tone="neutral">Partial submissions welcome</Badge>
      </div>
      {lesson.quiz.map((q, i) => (
        <section className="question-card" key={q.prompt}>
          <div className="question-top">
            <span className="question-number">0{i + 1}</span>
            <Badge tone="neutral">{i === 0 ? '20' : '30'} marks</Badge>
          </div>
          <h3>{q.prompt}</h3>
          <div className="answer-options">
            {q.options.map((option, j) => (
              <label
                className={`answer-option ${draft.answers[i] === j ? 'selected' : ''}`}
                key={option}
              >
                <input
                  type="radio"
                  name={`question-${lesson.day}-${i}`}
                  checked={draft.answers[i] === j}
                  onChange={() => {
                    const answers = [...draft.answers];
                    answers[i] = j;
                    update({ answers });
                    setFeedback(false);
                  }}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
          {feedback && (
            <p className={draft.answers[i] === q.answer ? 'feedback success' : 'feedback warning'}>
              {draft.answers[i] === null
                ? 'Not answered. '
                : draft.answers[i] === q.answer
                  ? 'Correct. '
                  : 'Try this reasoning: '}
              {q.why}
            </p>
          )}
        </section>
      ))}
      <section className="question-card coding-question">
        <div className="question-top">
          <span className="question-number">03</span>
          <Badge tone="neutral">50 marks · JavaScript</Badge>
        </div>
        <h3>Turn your idea into working code.</h3>
        <p>{lesson.task}</p>
        <p className="micro muted">
          Write <code>solve(input)</code> and return a JSON value. Runs happen in a disposable
          browser worker with a 2-second limit.
        </p>
        <div className="public-tests">
          {lesson.tests
            .filter((t) => !t.hidden)
            .map((t, i) => (
              <div key={i}>
                <span>Example {i + 1}</span>
                <code>{JSON.stringify(t.input)}</code>
                <span>Expected</span>
                <code>{JSON.stringify(t.expected)}</code>
              </div>
            ))}
        </div>
        <div className="editor-shell">
          <Suspense
            fallback={
              <textarea
                aria-label="Coding challenge"
                value={draft.code}
                onChange={(e) => update({ code: e.target.value })}
              />
            }
          >
            <Editor
              value={draft.code}
              onChange={(code) => {
                update({ code });
                setResult(null);
                setFeedback(false);
              }}
            />
          </Suspense>
        </div>
        <div className="button-row">
          <button className="button primary" onClick={() => void run()} disabled={running}>
            <Play size={15} />
            {running ? 'Running…' : 'Run all tests'}
          </button>
          <button className="button" onClick={hint}>
            <Lightbulb size={16} />
            Small hint
          </button>
          <button
            className="text-button"
            onClick={() => {
              setReveal(!reveal);
              if (!reveal) patch({ hints: { ...p.hints, [lesson.day]: hints + 1 } });
            }}
          >
            <Eye size={16} />
            {reveal ? 'Hide solution' : 'Show solution'}
          </button>
        </div>
        <div className="utility-button-row">
          <button
            className="text-button"
            onClick={() => {
              setBackup(structuredClone(draft));
              update({ answers: [null, null], code: starter });
              setResult(null);
              setFeedback(false);
            }}
          >
            Clear answers
          </button>
          <button
            className="text-button"
            disabled={!backup}
            onClick={() => {
              if (backup) {
                update(backup);
                setResult(null);
                notify('Your previous draft was restored.');
              }
            }}
          >
            Restore draft
          </button>
          <button
            className="text-button"
            onClick={() => {
              patch({
                snippets: { ...p.snippets, [`Day ${lesson.day} · ${lesson.title}`]: draft.code },
              });
              notify('Saved to your code snippets.');
            }}
          >
            Save code snippet
          </button>
          <button
            className="text-button"
            onClick={() =>
              void navigator.clipboard
                .writeText(draft.code)
                .then(() => notify('Code copied.'))
                .catch(() =>
                  notify('Clipboard access is unavailable. Select and copy the code directly.'),
                )
            }
          >
            Copy code
          </button>
        </div>
        {hintText && (
          <div className="notice">
            <Lightbulb size={18} />
            <span>{hintText}</span>
          </div>
        )}
        {reveal && (
          <div className="solution-box">
            <p className="warning">
              Use this to study, then close it and try again. This attempt is recorded as guided
              practice.
            </p>
            <pre>
              <code>{`function solve(input) {\n${lesson.solution}\n}`}</code>
            </pre>
            <button
              className="button small"
              onClick={() => {
                update({ code: `function solve(input) {\n${lesson.solution}\n}` });
                setResult(null);
              }}
            >
              Load into editor
            </button>
          </div>
        )}
        {result && (
          <div className="test-results" aria-live="polite">
            {result.error ? (
              <p className="error-message">
                <CircleAlert size={17} />
                {result.error}
              </p>
            ) : (
              <>
                <h4>
                  {result.results.filter((r) => r.passed).length} / {lesson.tests.length} tests
                  passed
                </h4>
                {result.results.map((r, i) => (
                  <div className={`test-result ${r.passed ? 'success' : 'error'}`} key={i}>
                    {r.passed ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
                    <span>
                      Test {i + 1}
                      {lesson.tests[i].hidden ? ' · extra edge case' : ''}:{' '}
                      {r.passed
                        ? 'passed'
                        : (r.error ??
                          `expected ${JSON.stringify(lesson.tests[i].expected)}, received ${JSON.stringify(r.actual)}`)}
                    </span>
                  </div>
                ))}
              </>
            )}
            {result.logs.length > 0 && <pre>{result.logs.join('\n')}</pre>}
          </div>
        )}
        <details className="custom-run">
          <summary>Try your own JSON input</summary>
          <p className="micro muted">
            This is a separate experiment. It does not change your checkpoint test score.
          </p>
          <label className="field-label">
            Custom JSON input
            <textarea
              aria-label="Custom JSON input"
              rows={4}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
            />
          </label>
          <button className="button small" disabled={running} onClick={() => void runCustom()}>
            <Play size={14} />
            Run custom input
          </button>
          {customResult && (
            <div className="custom-output" aria-live="polite">
              {customResult.error || customResult.results[0]?.error ? (
                <p className="error-message">
                  {customResult.error ?? customResult.results[0]?.error}
                </p>
              ) : (
                <>
                  <h4>Returned value</h4>
                  <pre>{JSON.stringify(customResult.results[0]?.actual, null, 2)}</pre>
                </>
              )}
              {customResult.logs.length > 0 && (
                <>
                  <h4>Console output</h4>
                  <pre>{customResult.logs.join('\n')}</pre>
                </>
              )}
            </div>
          )}
        </details>
        <p className="micro muted">
          The score checks outputs on these tests. It does not prove your complexity, originality,
          or complete pattern mastery. Extra tests are inspectable in this static website.
        </p>
      </section>
      <div className="assessment-submit">
        <div>
          <h3>
            {score === null
              ? 'Ready to check your understanding?'
              : `Latest saved attempt: ${score} / 100`}
          </h3>
          <p className="muted">Your previous attempts stay in your learning history.</p>
        </div>
        <button
          className="button primary"
          disabled={running || submitted}
          onClick={() => void submit()}
        >
          <Send size={16} />
          {submitted ? 'Attempt saved' : 'Submit answers'}
        </button>
      </div>
      {submitted && (
        <button
          className="button small"
          onClick={() => {
            setSubmitted(false);
            setFeedback(false);
            setScore(null);
            notify('A new attempt is ready. Your previous score stays in history.');
          }}
        >
          Start another attempt
        </button>
      )}
      {feedback && (
        <div className="notice">
          {score !== null && score >= 70
            ? 'Good progress. Explain why your approach works before moving on.'
            : 'Take another look at the feedback, try one small example by hand, then have another go. You can continue at your own pace.'}
        </div>
      )}
    </div>
  );
}
