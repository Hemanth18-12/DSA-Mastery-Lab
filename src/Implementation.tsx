import { lazy, Suspense, useState } from 'react';
import { Code2, Lightbulb, Play } from 'lucide-react';
import type { Lesson } from './core/curriculum';
import type { RunResult } from './core/runner';
import { runCode } from './core/runner';
import { useProfile, useStore } from './store';
import { Badge, useApp } from './ui';
import { starter } from './Assessment';
const Editor = lazy(() => import('./Editor'));
export default function Implementation({ lesson }: { lesson: Lesson }) {
  const p = useProfile(),
    patch = useStore((s) => s.patch),
    { notify } = useApp();
  const draft = p.drafts[lesson.day] ?? { answers: [null, null], code: starter };
  const [result, setResult] = useState<RunResult | null>(null),
    [busy, setBusy] = useState(false),
    [showReference, setShowReference] = useState(false);
  return (
    <section className="lesson-reading implementation-pad">
      <Badge>
        <Code2 size={14} />
        TURN YOUR STEPS INTO CODE
      </Badge>
      <h2>Build the idea, one line at a time.</h2>
      <p>
        Use your reasoning from the previous stages. Write down which values you need to remember,
        what repeats, and when the algorithm stops.
      </p>
      <div className="example-box">{lesson.task}</div>
      <ol className="algorithm-steps">
        {lesson.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="micro muted">
        This browser editor runs JavaScript. Your selected language controls the visualization
        examples. Your draft carries into the three-question checkpoint; this practice run does not
        create a score.
      </p>
      <div className="editor-shell">
        <Suspense fallback={<p className="loading">Opening the editor…</p>}>
          <Editor
            value={draft.code}
            onChange={(code) => {
              patch({ drafts: { ...p.drafts, [lesson.day]: { ...draft, code } } });
              setResult(null);
            }}
          />
        </Suspense>
      </div>
      <div className="button-row">
        <button
          className="button primary"
          disabled={busy}
          onClick={() =>
            void (async () => {
              setBusy(true);
              setResult(
                await runCode(
                  draft.code,
                  lesson.tests.filter((t) => !t.hidden),
                ),
              );
              setBusy(false);
            })()
          }
        >
          <Play size={15} />
          {busy ? 'Running…' : 'Try the public examples'}
        </button>
        <button
          className="button"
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
          onClick={() => {
            setShowReference(!showReference);
            if (!showReference)
              patch({ hints: { ...p.hints, [lesson.day]: (p.hints[lesson.day] ?? 0) + 1 } });
          }}
        >
          <Lightbulb size={15} />
          {showReference ? 'Hide reference' : 'Show reference on request'}
        </button>
      </div>
      {result && (
        <div className="test-results" aria-live="polite">
          {result.error ? (
            <p className="error-message">{result.error}</p>
          ) : (
            <>
              <h4>
                {result.results.filter((r) => r.passed).length} / {result.results.length} public
                examples passed
              </h4>
              {result.results
                .filter((r) => !r.passed)
                .map((r, i) => (
                  <p className="warning" key={i}>
                    {r.error ??
                      `Returned ${JSON.stringify(r.actual)}. Walk through your variables by hand and compare with the task.`}
                  </p>
                ))}
            </>
          )}
        </div>
      )}
      {showReference && (
        <div className="solution-box">
          <p className="warning">
            Reference JavaScript · revealing it records guided practice. Try explaining each step
            before using it.
          </p>
          <pre>
            <code>{`function solve(input) {\n${lesson.solution}\n}`}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
