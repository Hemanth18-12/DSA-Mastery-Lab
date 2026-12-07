/* Runs learner-written JavaScript in a disposable worker, never the page UI. */
self.onmessage = async ({ data }) => {
  const lines = [];
  const safeLog = (...args) => {
    if (lines.length < 40) lines.push(args.map((v) => String(v).slice(0, 300)).join(' '));
  };
  console.log = safeLog;
  console.info = safeLog;
  console.warn = safeLog;
  console.error = safeLog;
  const canonical = (value) => {
    if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
    if (value !== null && typeof value === 'object')
      return (
        '{' +
        Object.keys(value)
          .sort()
          .map((k) => JSON.stringify(k) + ':' + canonical(value[k]))
          .join(',') +
        '}'
      );
    return JSON.stringify(value);
  };
  try {
    const solve = new Function('"use strict";\n' + data.code + '\n;return solve;')();
    if (typeof solve !== 'function') throw new Error('Define a function named solve(input).');
    const results = [];
    for (const test of data.tests) {
      try {
        const actual = await solve(structuredClone(test.input));
        const actualText = canonical(actual);
        if (!actualText || actualText.length > 50000)
          throw new Error('Return a JSON value smaller than 50 KB.');
        results.push({
          passed: actualText === canonical(test.expected),
          actual: JSON.parse(actualText),
        });
      } catch (error) {
        results.push({
          passed: false,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
    self.postMessage({ results, logs: lines });
  } catch (error) {
    self.postMessage({
      results: [],
      logs: lines,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
