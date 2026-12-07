import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/core/curriculum';
import { algorithmNames, parseInput, program, trace } from '../src/core/trace';
import type { Algorithm, Language } from '../src/core/trace';
import {
  makeProfile,
  parseImport,
  missingPrerequisites,
  metrics,
  revisionDue,
} from '../src/core/progress';
for (const lesson of lessons)
  test(`Day ${lesson.day}: all reference solutions pass their actual cases`, () => {
    const solve = new Function('input', lesson.solution);
    for (const test of lesson.tests)
      assert.deepEqual(
        solve(structuredClone(test.input)),
        test.expected,
        `Input: ${JSON.stringify(test.input)}`,
      );
  });
test('The 45-day curriculum is complete, unique, and has no forward prerequisite references', () => {
  assert.equal(lessons.length, 45);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 45);
  for (const [i, l] of lessons.entries()) {
    assert.equal(l.day, i + 1);
    assert.equal(l.quiz.length, 2);
    assert.ok(l.task.length > 20);
    assert.ok(l.requires.every((d) => d < l.day));
    assert.ok(l.tests.some((t) => t.hidden));
    for (const q of l.quiz) assert.equal(q.options.length, 3);
  }
});
test('Real sorting, search, linked-list, tree, BFS, and DP outputs', () => {
  assert.deepEqual(trace('bubble', [5, 2, 2, -1]).at(-1)!.output, [-1, 2, 2, 5]);
  assert.deepEqual(trace('binary', [1, 3, 8, 12], 8).at(-1)!.output, [2]);
  assert.deepEqual(trace('binary', [1, 3, 8, 12], 7).at(-1)!.output, [-1]);
  assert.deepEqual(trace('reverse', [1, 2, 3]).at(-1)!.values, [3, 2, 1]);
  assert.deepEqual(trace('linked', [8, 5, 2]).at(-1)!.edges, [
    [1, 0],
    [2, 1],
  ]);
  assert.deepEqual(trace('tree', [4, 2, 6, 1, 3]).at(-1)!.output, [1, 2, 3, 4, 6]);
  assert.deepEqual(trace('bfs', [0, 1, 2, 3]).at(-1)!.output, [0, 1, 2, 3]);
  assert.deepEqual(trace('dp', [], 6).at(-1)!.output, [13]);
  assert.deepEqual(trace('kadane', [-6, -2, -7]).at(-1)!.output, [-2]);
  assert.deepEqual(trace('window', [-4, -2, -3], 2).at(-1)!.output, [-5]);
});
test('Snapshots are immutable and deterministic when moving backward', () => {
  const a = trace('bubble', [3, 1, 2]);
  const before = structuredClone(a[0]);
  const changed = a.find((s) => s.op === 'swap')!;
  assert.notDeepEqual(changed.values, before.values);
  assert.deepEqual(a[0], before);
  assert.deepEqual(a, trace('bubble', [3, 1, 2]));
});
for (const algorithm of Object.keys(algorithmNames) as Algorithm[])
  test(`${algorithm}: every event maps to a valid source line in all four languages`, () => {
    const steps = trace(algorithm, [1, 2, 3, 4], algorithm === 'window' ? 2 : 3);
    for (const lang of ['java', 'cpp', 'c', 'python'] as Language[]) {
      const source = program(algorithm, lang);
      for (const step of steps) {
        const line = source.mapping[step.op];
        assert.ok(line >= 1 && line <= source.code.length, `${lang}: ${step.op}`);
      }
      assert.ok(source.code.every((line) => !line.includes('@')));
    }
  });
test('Input constraints reject malformed values and invalid preconditions', () => {
  assert.throws(() => parseInput('1, nope'));
  assert.throws(() => parseInput(''));
  assert.throws(() => parseInput('1.5'));
  assert.throws(() => trace('binary', [3, 1], 1));
  assert.throws(() => trace('window', [1, 2], 3));
  assert.throws(() => trace('kadane', []));
  assert.throws(() => trace('dp', [], 31));
});
test('LeetCode prerequisites require both coverage and an actual assessment record', () => {
  const p = makeProfile('A');
  p.status[3] = 'covered';
  p.status[5] = 'covered';
  assert.deepEqual(missingPrerequisites(p, [3, 5]), [3, 5]);
  p.attempts.push({
    day: 3,
    date: new Date().toISOString(),
    score: 20,
    marks: [20, 0, 0],
    answers: [1, null],
    passed: 0,
    total: 3,
    hinted: false,
    code: '',
  });
  assert.deepEqual(missingPrerequisites(p, [3, 5]), [5]);
});
test('New learners have no achievements; records are independent', () => {
  const a = makeProfile('A'),
    b = makeProfile('B');
  a.notes[1] = 'mine';
  assert.equal(b.notes[1], undefined);
  assert.deepEqual(metrics(b), {
    complete: 0,
    seconds: 0,
    independent: 0,
    streak: 0,
    average: null,
  });
});
test('Progress import validates data and creates a fresh profile ID', () => {
  const p = makeProfile();
  p.notes[1] = 'Remember the invariant';
  const imported = parseImport(JSON.stringify({ version: 1, profile: p }));
  assert.notEqual(imported.id, p.id);
  assert.equal(imported.notes[1], p.notes[1]);
  assert.throws(() => parseImport('{"version":1,"profile":{"name":"fake"}}'));
  assert.throws(() =>
    parseImport(JSON.stringify({ version: 1, profile: { ...p, currentDay: 46 } })),
  );
});
test('Revision schedule advances through 1, 3, 7, and 14 days', () => {
  const p = makeProfile();
  p.status[1] = 'covered';
  p.attempts = [
    {
      day: 1,
      date: '2026-12-01T00:00:00.000Z',
      score: 70,
      marks: [20, 0, 50],
      answers: [1, 1],
      passed: 3,
      total: 3,
      hinted: false,
      code: '',
    },
  ];
  assert.equal(revisionDue(p, new Date('2026-12-02T01:00:00Z')).length, 1);
  p.revised[1] = '2026-12-02T01:00:00.000Z';
  assert.equal(revisionDue(p, new Date('2026-12-02T02:00:00Z')).length, 0);
  assert.equal(revisionDue(p, new Date('2026-12-04T00:00:00Z')).length, 1);
});

test('Running totals and maximum traces handle empty sums and negative values', () => {
  assert.deepEqual(trace('sum', []).at(-1)!.output, [0]);
  assert.deepEqual(trace('sum', [4, -7, 2]).at(-1)!.output, [-1]);
  assert.deepEqual(trace('maximum', [-7, -2, -9]).at(-1)!.output, [-2]);
  assert.throws(() => trace('maximum', []));
});

test('Six-stage legacy progress moves to the matching seven-stage workspace without losing data', () => {
  const { lessonFormat: _format, ...legacy } = makeProfile('Earlier learner');
  legacy.lessonStep = { 3: 4, 4: 5 };
  legacy.notes['3'] = 'keep this note';
  const imported = parseImport(JSON.stringify({ version: 1, profile: legacy }));
  assert.equal(imported.lessonFormat, 2);
  assert.equal(imported.lessonStep['3'], 5);
  assert.equal(imported.lessonStep['4'], 6);
  assert.equal(imported.notes['3'], 'keep this note');
});
