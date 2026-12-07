import type { TestCase } from './curriculum.js';
export type RunResult = {
  results: { passed: boolean; actual?: unknown; error?: string }[];
  logs: string[];
  error?: string;
};
export function runCode(code: string, tests: TestCase[]): Promise<RunResult> {
  return new Promise((resolve) => {
    const worker = new Worker('/runner.js');
    const finish = (r: RunResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(r);
    };
    const timer = setTimeout(
      () =>
        finish({
          results: [],
          logs: [],
          error: 'Stopped after 2 seconds. Check your loop condition or recursive base case.',
        }),
      2000,
    );
    worker.onmessage = (e) => finish(e.data);
    worker.onerror = () =>
      finish({
        results: [],
        logs: [],
        error: 'The code worker could not run. Check your browser settings, then try again.',
      });
    worker.postMessage({ code, tests });
  });
}
