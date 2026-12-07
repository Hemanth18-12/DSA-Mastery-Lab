import { lazy, Suspense, Component, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, CSSProperties } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Shuffle,
  Maximize,
  Code2,
  SlidersHorizontal,
  Box,
  Square,
  Eye,
  EyeOff,
} from 'lucide-react';
import { trace, program, parseInput, algorithmNames, complexity } from './core/trace';
import type { Algorithm, Language, Step } from './core/trace';
import { useProfile, useStore } from './store';
const Scene = lazy(() => import('./Scene'));
class WebGLBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}
export function Code({ lines, active }: { lines: string[]; active?: number }) {
  return (
    <div className="code-block" aria-label="Source code">
      {lines.map((line, i) => (
        <div
          className={`code-line ${active === i + 1 ? 'executing' : ''}`}
          key={i}
          aria-current={active === i + 1 ? 'step' : undefined}
        >
          <span className="line-number">{i + 1}</span>
          <code>
            {line
              .split(
                /(\b(?:static|int|long|void|return|if|else|while|for|def|const|let|function|new|boolean|true|false|null|None|in)\b|\b\d+\b)/g,
              )
              .map((piece, j) => (
                <span
                  className={
                    /^(static|int|long|void|return|if|else|while|for|def|const|let|function|new|boolean|true|false|null|None|in)$/.test(
                      piece,
                    )
                      ? 'syntax-key'
                      : /^\d+$/.test(piece)
                        ? 'syntax-number'
                        : ''
                  }
                  key={j}
                >
                  {piece || ' '}
                </span>
              ))}
          </code>
        </div>
      ))}
    </div>
  );
}
function FlatScene({ step, algorithm }: { step: Step; algorithm: Algorithm }) {
  const tree = algorithm === 'tree',
    graph = algorithm === 'bfs',
    n = step.values.length;
  if (algorithm === 'stack')
    return (
      <div className="stack-display" aria-label="Current stack">
        <span className="micro muted">Current stack · newest on top</span>
        <div className="stack-slots">
          {step.stack?.length ? (
            [...step.stack].reverse().map((v, i) => (
              <div className={`stack-slot ${i === 0 ? 'stack-top' : ''}`} key={i}>
                {i === 0 && <span>top</span>}
                <strong>{v}</strong>
              </div>
            ))
          ) : (
            <span className="stack-empty">Empty stack</span>
          )}
        </div>
      </div>
    );
  if (tree || graph) {
    const point = (i: number) => {
      if (graph) {
        const a = (2 * Math.PI * i) / n;
        return [300 + Math.cos(a) * 210, 135 + Math.sin(a) * 92];
      }
      const l = Math.floor(Math.log2(i + 1)),
        count = 2 ** l;
      return [(600 * (i - (count - 1) + 0.5)) / count, 35 + l * 70];
    };
    return (
      <div className="flat-graph">
        <svg
          viewBox={`0 0 600 ${tree ? Math.max(250, 70 * Math.ceil(Math.log2(n + 1))) : 280}`}
          role="img"
          aria-label={
            tree
              ? 'Binary tree with active nodes and connecting edges'
              : 'Sample graph with active nodes and connecting edges'
          }
        >
          {step.edges?.map(([a, b], i) => {
            const [x1, y1] = point(a),
              [x2, y2] = point(b);
            return (
              <g key={i}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--border-strong)"
                  strokeWidth="2"
                />
              </g>
            );
          })}
          {step.values.map((v, i) => {
            const [x, y] = point(i),
              active = step.active.includes(i);
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r="22"
                  fill={
                    active
                      ? 'var(--primary)'
                      : step.visited?.includes(i)
                        ? 'var(--success-surface)'
                        : 'var(--elevated)'
                  }
                  stroke={active ? 'var(--primary-hover)' : 'var(--border-strong)'}
                />
                <text
                  x={x}
                  y={y + 6}
                  textAnchor="middle"
                  fill={active ? 'var(--primary-ink)' : 'var(--text)'}
                  fontSize="17"
                >
                  {v}
                </text>
                <text
                  x={x}
                  y={y + 38}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="12"
                >
                  node {i}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }
  return (
    <div className="array-scene" aria-label="Algorithm data state">
      <div className="array-row">
        {step.values.map((v, i) => {
          const pointers = Object.entries(step.pointers).filter(([, at]) => at === i);
          return (
            <div className="cell-wrap" key={i}>
              <div className="cell-pointers">
                {pointers.map(([name]) => (
                  <span key={name}>{name}</span>
                ))}
              </div>
              <div
                className={`array-cell ${step.active.includes(i) ? 'active-cell' : ''} ${step.done.includes(i) ? 'done-cell' : ''}`}
              >
                <strong>{v}</strong>
                {step.active.includes(i) && <span className="sr-only">active</span>}
              </div>
              <span className="array-index">{i}</span>
            </div>
          );
        })}
      </div>
      {algorithm === 'linked' && (
        <div className="link-states">
          References: {step.edges?.map(([a, b]) => `${a} → ${b}`).join(' · ') || 'all null'}
        </div>
      )}
    </div>
  );
}
export default function Visualizer({
  initial = 'binary',
  compact = false,
}: {
  initial?: Algorithm;
  compact?: boolean;
}) {
  const p = useProfile(),
    patch = useStore((s) => s.patch);
  const [algorithm, setAlgorithm] = useState<Algorithm>(initial);
  const saved = p.visualizerState[initial];
  const [input, setInput] = useState(saved?.input ?? '2, 4, 7, 9, 12, 16, 21');
  const [values, setValues] = useState(() => {
    try {
      return parseInput(saved?.input ?? '2, 4, 7, 9, 12, 16, 21');
    } catch {
      return [2, 4, 7, 9, 12, 16, 21];
    }
  });
  const [parameter, setParameter] = useState(
    saved?.parameter ?? (initial === 'window' ? 3 : initial === 'dp' ? 6 : 12),
  );
  const [at, setAt] = useState(saved?.at ?? 0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(850);
  const [error, setError] = useState('');
  const [three, setThree] = useState(saved?.three ?? false);
  const [mobilePanel, setMobilePanel] = useState('visual');
  const [panelWidth, setPanelWidth] = useState(55);
  const [copied, setCopied] = useState(false);
  const [showCode, setShowCode] = useState(true);
  const [showVars, setShowVars] = useState(true);
  const [resetCamera, setResetCamera] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const result = useMemo(() => {
    try {
      return { steps: trace(algorithm, values, parameter), error: '' };
    } catch (e) {
      return { steps: [], error: (e as Error).message };
    }
  }, [algorithm, values, parameter]);
  const steps = result.steps;
  const step = steps[Math.min(at, steps.length - 1)];
  const source = program(algorithm, p.language);
  const change = (a: Algorithm) => {
    setAlgorithm(a);
    setAt(0);
    setPlaying(false);
    setError('');
    const previous = useStore.getState().profiles[0].visualizerState[a];
    if (previous) {
      try {
        const next = parseInput(previous.input);
        trace(a, next, previous.parameter);
        setInput(previous.input);
        setValues(next);
        setParameter(previous.parameter);
        setAt(previous.at);
        setThree(previous.three);
        return;
      } catch {}
    }
    if (a === 'binary' && values.some((v, i) => i > 0 && v < values[i - 1])) {
      const sorted = [...values].sort((a, b) => a - b);
      setValues(sorted);
      setInput(sorted.join(', '));
    }
    if (a === 'window') setParameter(Math.min(3, values.length));
    else if (a === 'dp') setParameter(6);
  };
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(
      () =>
        setAt((prev) => {
          if (prev >= steps.length - 1) {
            setPlaying(false);
            return prev;
          }
          return prev + 1;
        }),
      speed,
    );
    return () => clearInterval(id);
  }, [playing, speed, steps.length]);
  useEffect(() => {
    if (playing || result.error || !useStore.getState().accountId) return;
    const timer = setTimeout(() => {
      const state = useStore.getState(),
        profile = state.profiles[0];
      const view = {
        input: values.join(', '),
        parameter,
        at: Math.min(at, steps.length - 1),
        three,
      };
      if (JSON.stringify(profile.visualizerState[algorithm]) !== JSON.stringify(view))
        state.patch({ visualizerState: { ...profile.visualizerState, [algorithm]: view } });
    }, 450);
    return () => clearTimeout(timer);
  }, [algorithm, values, parameter, at, three, playing, result.error, steps.length]);
  const move = (next: number) => {
    setPlaying(false);
    setAt(Math.max(0, Math.min(next, steps.length - 1)));
  };
  const apply = () => {
    try {
      const a = parseInput(input);
      trace(algorithm, a, parameter);
      setValues(a);
      setAt(0);
      setPlaying(false);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <div
      className={`visualizer ${compact ? 'compact-visualizer' : ''} mobile-${mobilePanel}`}
      ref={root}
    >
      <div className="visualizer-tools">
        <label className="sr-only" htmlFor="algorithm">
          Algorithm
        </label>
        <select
          id="algorithm"
          value={algorithm}
          onChange={(e) => change(e.target.value as Algorithm)}
        >
          {Object.entries(algorithmNames).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <div className="spacer" />
        <button
          className="icon-button"
          aria-label={three ? 'Switch to 2D' : 'Switch to 3D'}
          title={three ? 'Switch to 2D' : 'Switch to 3D'}
          onClick={() => setThree(!three)}
        >
          {three ? <Square size={17} /> : <Box size={17} />}
        </button>
        <button
          className="icon-button"
          aria-label="Reset camera"
          title="Reset camera"
          onClick={() => {
            setResetCamera((v) => v + 1);
            if (!three) move(0);
          }}
        >
          <RotateCcw size={17} />
        </button>
        <button
          className="icon-button"
          aria-label="Toggle code"
          title="Toggle code"
          onClick={() => {
            setShowCode(!showCode);
            setMobilePanel('visual');
          }}
        >
          <Code2 size={17} />
        </button>
        <button
          className="icon-button"
          aria-label="Toggle variables"
          title="Toggle variables"
          onClick={() => setShowVars(!showVars)}
        >
          <SlidersHorizontal size={17} />
        </button>
        <button
          className="icon-button"
          aria-label="Full screen"
          title="Full screen"
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else
              void root.current
                ?.requestFullscreen()
                .catch(() => setError('Full screen is unavailable in this browser.'));
          }}
        >
          <Maximize size={17} />
        </button>
      </div>
      <div className="lesson-content-tabs" role="tablist" aria-label="Visualizer panels">
        <button
          role="tab"
          aria-selected={mobilePanel === 'visual'}
          onClick={() => setMobilePanel('visual')}
        >
          Visualization
        </button>
        <button
          role="tab"
          aria-selected={mobilePanel === 'code'}
          disabled={!showCode}
          onClick={() => setMobilePanel('code')}
        >
          Code
        </button>
      </div>
      <label className="panel-resizer">
        Visualization width
        <input
          type="range"
          aria-label="Visualization panel width"
          min="35"
          max="70"
          value={panelWidth}
          onChange={(e) => setPanelWidth(Number(e.target.value))}
        />
        <span>{panelWidth}%</span>
      </label>
      <div className="visualizer-input">
        <label>
          Numbers
          <input
            aria-label="Custom input numbers"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') apply();
            }}
          />
        </label>
        {['binary', 'linear', 'window', 'dp'].includes(algorithm) && (
          <label>
            {algorithm === 'window' ? 'Window k' : algorithm === 'dp' ? 'Stairs n' : 'Target'}
            <input
              className="parameter"
              type="number"
              value={parameter}
              onChange={(e) => {
                setParameter(Number(e.target.value));
                setAt(0);
                setPlaying(false);
              }}
            />
          </label>
        )}
        <button className="button small" onClick={apply}>
          Apply input
        </button>
        <button
          className="icon-button"
          title="Generate random input"
          aria-label="Generate random input"
          onClick={() => {
            const a = Array.from({ length: 7 }, () => Math.floor(Math.random() * 25) + 1);
            if (algorithm === 'binary') a.sort((a, b) => a - b);
            setInput(a.join(', '));
            setValues(a);
            setAt(0);
            setPlaying(false);
            setError('');
          }}
        >
          <Shuffle size={17} />
        </button>
      </div>
      {(error || result.error) && (
        <p className="error-message" role="alert">
          {error || result.error}
        </p>
      )}
      {step && (
        <>
          <div
            className={`visualizer-panels ${!showCode ? 'no-code' : ''}`}
            style={
              {
                '--visual-columns': showCode ? `${panelWidth}% minmax(0,1fr)` : '1fr',
              } as CSSProperties
            }
          >
            <div className="visual-stage">
              <div className="stage-label">
                <span>LIVE EXECUTION</span>
                <span>{three ? '3D · drag to orbit' : '2D · simplified view'}</span>
              </div>
              {three ? (
                <WebGLBoundary
                  fallback={
                    <>
                      <p className="muted">3D is unavailable. Here is the same state in 2D.</p>
                      <FlatScene step={step} algorithm={algorithm} />
                    </>
                  }
                >
                  <Suspense fallback={<p className="loading">Loading 3D view…</p>}>
                    <Scene step={step} algorithm={algorithm} reset={resetCamera} />
                  </Suspense>
                </WebGLBoundary>
              ) : (
                <FlatScene step={step} algorithm={algorithm} />
              )}
              <div className="stage-legend">
                <span>
                  <i className="pink-square" /> Active
                </span>
                <span>
                  <i className="green-square" /> Processed
                </span>
                <span>Index starts at 0</span>
              </div>
              {algorithm === 'bfs' && (
                <p className="micro muted">
                  Sample topology: undirected chain, plus edge 0–2. Input numbers label the nodes.
                </p>
              )}
              {algorithm === 'dp' && (
                <p className="micro muted">
                  Stair count defines the table. The numbers field is unused for this algorithm.
                </p>
              )}
              <div className="playback">
                <button
                  className="icon-button"
                  aria-label="Previous step"
                  disabled={at === 0}
                  onClick={() => move(at - 1)}
                >
                  <SkipBack size={17} />
                </button>
                <button
                  className="play-button"
                  aria-label={playing ? 'Pause' : 'Play'}
                  onClick={() => {
                    if (at === steps.length - 1) setAt(0);
                    setPlaying(!playing);
                  }}
                >
                  {playing ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
                </button>
                <button
                  className="icon-button"
                  aria-label="Next step"
                  disabled={at >= steps.length - 1}
                  onClick={() => move(at + 1)}
                >
                  <SkipForward size={17} />
                </button>
                <button
                  className="icon-button"
                  aria-label="Reset execution"
                  onClick={() => move(0)}
                >
                  <RotateCcw size={17} />
                </button>
                <span className="step-count">
                  {at + 1} / {steps.length}
                </span>
                <label className="speed-label">
                  Speed
                  <select
                    aria-label="Playback speed"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                  >
                    <option value={1500}>0.5×</option>
                    <option value={850}>1×</option>
                    <option value={350}>2×</option>
                  </select>
                </label>
              </div>
              <input
                aria-label="Execution timeline"
                className="timeline"
                type="range"
                min="0"
                max={steps.length - 1}
                value={Math.min(at, steps.length - 1)}
                onChange={(e) => move(Number(e.target.value))}
              />
            </div>
            {showCode && (
              <div className="source-panel">
                <div className="source-header">
                  <button
                    className="text-button"
                    aria-label="Copy reference code"
                    onClick={() =>
                      void navigator.clipboard
                        .writeText(source.code.join('\n'))
                        .then(() => setCopied(true))
                        .catch(() =>
                          setError(
                            'Clipboard access is unavailable. Select and copy the source text directly.',
                          ),
                        )
                    }
                  >
                    {copied ? 'Copied' : 'Copy code'}
                  </button>
                  <span>
                    <Code2 size={15} /> ALGORITHM CODE
                  </span>
                  <select
                    aria-label="Code language"
                    value={p.language}
                    onChange={(e) => patch({ language: e.target.value as Language })}
                  >
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="c">C</option>
                    <option value="python">Python</option>
                  </select>
                </div>
                <Code lines={source.code} active={source.mapping[step.op]} />
                <p className="micro muted source-note">
                  Reference function · surrounding imports/types may be required. Step highlighting
                  follows the operation.
                </p>
              </div>
            )}
          </div>
          <div className="execution-explanation" aria-live="polite">
            <span className="operation-label">
              STEP {at + 1}
              <b>{step.op}</b>
            </span>
            <p>{step.explanation}</p>
          </div>
          {showVars && (
            <div className="variables">
              {Object.entries(step.vars).map(([key, value]) => (
                <div key={key}>
                  <span>{key}</span>
                  <code>{value}</code>
                </div>
              ))}
              <div>
                <span>comparisons</span>
                <code>{step.comparisons}</code>
              </div>
              <div>
                <span>writes</span>
                <code>{step.writes}</code>
              </div>
              {['stack', 'tree', 'bfs'].includes(algorithm) && (
                <div>
                  <span>{algorithm === 'bfs' ? 'queue' : 'stack'}</span>
                  <code>[{step.stack?.join(', ')}]</code>
                </div>
              )}
            </div>
          )}
          <div className="trace-footer">
            <span>
              Time{' '}
              <code>
                {algorithm === 'bfs' && p.language === 'c'
                  ? 'O(V²) matrix version'
                  : complexity[algorithm][0]}
              </code>
            </span>
            <span>
              Space{' '}
              <code>
                {algorithm === 'bfs' && p.language === 'c'
                  ? 'O(V²) matrix storage'
                  : complexity[algorithm][1]}
              </code>
            </span>
            <span>
              Output <code>{step.output.length ? JSON.stringify(step.output) : '—'}</code>
            </span>
            <button className="text-button" onClick={() => setShowVars(!showVars)}>
              {showVars ? <EyeOff size={14} /> : <Eye size={14} />} Variables
            </button>
          </div>
          <details className="dry-run">
            <summary>Inspect the dry run ({steps.length} saved states)</summary>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Step</th>
                    <th>Operation</th>
                    <th>Variables</th>
                    <th>Output</th>
                  </tr>
                </thead>
                <tbody>
                  {steps.map((s) => (
                    <tr key={s.id} className={s.id === at ? 'selected-row' : ''}>
                      <td>
                        <button className="text-button" onClick={() => move(s.id)}>
                          {s.id + 1}
                        </button>
                      </td>
                      <td>{s.op}</td>
                      <td>
                        <code>{JSON.stringify(s.vars)}</code>
                      </td>
                      <td>
                        <code>{JSON.stringify(s.output)}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </div>
  );
}
