import { z } from 'zod';
import { lessons } from './curriculum.js';
export const statuses = [
  'not-started',
  'learning',
  'practising',
  'covered',
  'needs-revision',
  'deferred',
] as const;
export type Status = (typeof statuses)[number];
export type Attempt = {
  id?: string;
  day: number;
  date: string;
  score: number;
  marks: number[];
  answers: (number | null)[];
  passed: number;
  total: number;
  hinted: boolean;
  code: string;
};
export type Mistake = {
  id: string;
  day: number;
  date: string;
  kind: string;
  detail: string;
  original: string;
  resolved: boolean;
};
export type Profile = {
  id: string;
  lessonFormat: 2;
  name: string;
  language: 'java' | 'cpp' | 'c' | 'python';
  simple: boolean;
  currentDay: number;
  startTime: string;
  lessonStep: Record<string, number>;
  hints: Record<string, number>;
  drafts: Record<string, { code: string; answers: (number | null)[] }>;
  status: Record<string, Status>;
  attempts: Attempt[];
  notes: Record<string, string>;
  bookmarks: number[];
  mistakes: Mistake[];
  sessions: { date: string; seconds: number }[];
  leetcode: Record<string, 'attempted' | 'accepted'>;
  revised: Record<string, string>;
  onboardingComplete: boolean;
  theme: 'dark' | 'light' | 'system';
  focus: boolean;
  experience: string;
  goals: string[];
  dailyMinutes: number;
  timeZone: string;
  reminders: boolean;
  recentLessons: number[];
  snippets: Record<string, string>;
  visualizerState: Record<string, { input: string; parameter: number; at: number; three: boolean }>;
};
const day = z.number().int().min(1).max(45);
const date = z.string().datetime({ offset: true });
export const profileSchema = z.object({
  lessonFormat: z.literal(2).default(2),
  onboardingComplete: z.boolean().default(false),
  theme: z.enum(['dark', 'light', 'system']).default('system'),
  focus: z.boolean().default(false),
  experience: z.string().max(60).default('Beginner'),
  goals: z.array(z.string().max(60)).max(6).default(['Logic building']),
  dailyMinutes: z.number().int().min(30).max(240).default(90),
  timeZone: z
    .string()
    .max(100)
    .refine((value) => {
      try {
        new Intl.DateTimeFormat('en', { timeZone: value });
        return true;
      } catch {
        return false;
      }
    })
    .default('Asia/Kolkata'),
  reminders: z.boolean().default(true),
  recentLessons: z.array(day).max(8).default([]),
  snippets: z.record(z.string().max(100), z.string().max(30000)).default({}),
  visualizerState: z
    .record(
      z.string().max(30),
      z.object({
        input: z.string().max(300),
        parameter: z.number().int().min(-1000000).max(1000000),
        at: z.number().int().min(0).max(2000),
        three: z.boolean(),
      }),
    )
    .default({}),
  id: z.string().max(100),
  name: z.string().trim().min(1).max(40),
  language: z.enum(['java', 'cpp', 'c', 'python']),
  simple: z.boolean(),
  currentDay: day,
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  lessonStep: z.record(z.string(), z.number().int().min(0).max(6)).default({}),
  hints: z.record(z.string(), z.number().int().min(0).max(10000)).default({}),
  drafts: z
    .record(
      z.string(),
      z.object({
        code: z.string().max(30000),
        answers: z.array(z.number().int().min(0).max(2).nullable()).length(2),
      }),
    )
    .default({}),
  status: z.record(z.string().regex(/^(?:[1-9]|[1-3]\d|4[0-5])$/), z.enum(statuses)),
  attempts: z
    .array(
      z.object({
        id: z.string().max(100).optional(),
        day,
        date,
        score: z.number().min(0).max(100),
        marks: z.array(z.number().min(0).max(50)).length(3),
        answers: z.array(z.number().int().min(0).max(2).nullable()).length(2),
        passed: z.number().int().nonnegative(),
        total: z.number().int().nonnegative(),
        hinted: z.boolean(),
        code: z.string().max(30000),
      }),
    )
    .max(5000),
  notes: z.record(z.string().max(100), z.string().max(30000)),
  bookmarks: z.array(day).max(45),
  mistakes: z
    .array(
      z.object({
        id: z.string().max(100),
        day,
        date,
        kind: z.string().max(100),
        detail: z.string().max(10000),
        original: z.string().max(30000),
        resolved: z.boolean(),
      }),
    )
    .max(5000),
  sessions: z.array(z.object({ date, seconds: z.number().int().min(0).max(86400) })).max(10000),
  leetcode: z.record(z.string().max(10), z.enum(['attempted', 'accepted'])),
  revised: z.record(z.string().max(100), date),
});
export function makeProfile(name = 'Learner'): Profile {
  return {
    id: crypto.randomUUID(),
    lessonFormat: 2,
    name,
    language: 'java',
    simple: true,
    currentDay: 1,
    startTime: '18:30',
    lessonStep: {},
    hints: {},
    drafts: {},
    status: {},
    attempts: [],
    notes: {},
    bookmarks: [],
    mistakes: [],
    sessions: [],
    leetcode: {},
    revised: {},
    onboardingComplete: false,
    theme: 'system',
    focus: false,
    experience: 'Beginner',
    goals: ['Logic building'],
    dailyMinutes: 90,
    timeZone: 'Asia/Kolkata',
    reminders: true,
    recentLessons: [],
    snippets: {},
    visualizerState: {},
  };
}
export function upgradeProfileRecord(value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  const raw = value as Record<string, unknown>;
  if (raw.lessonFormat === 2) return value;
  const steps =
    raw.lessonStep && typeof raw.lessonStep === 'object' && !Array.isArray(raw.lessonStep)
      ? Object.fromEntries(
          Object.entries(raw.lessonStep).map(([key, step]) => [
            key,
            typeof step === 'number' && step >= 4 ? step + 1 : step,
          ]),
        )
      : {};
  return { ...raw, lessonFormat: 2, lessonStep: steps };
}
export function parseImport(raw: string): Profile {
  if (raw.length > 5000000)
    throw new Error('This file is too large. Use a progress export smaller than 5 MB.');
  const data = JSON.parse(raw);
  if (data.version !== 1) throw new Error('Use a DSA Mastery Lab progress export (version 1).');
  const parsed = profileSchema.safeParse(upgradeProfileRecord(data.profile));
  if (!parsed.success)
    throw new Error(
      'The file contains invalid or incomplete progress data. Your current progress was not changed.',
    );
  return { ...parsed.data, id: crypto.randomUUID() };
}
export const covered = (p: Profile, day: number) => p.status[day] === 'covered';
export function revisionDue(
  p: Profile,
  now = new Date(),
): { day: number; due: string; reason: string }[] {
  return lessons
    .filter((l) => covered(p, l.day) || p.status[l.day] === 'needs-revision')
    .flatMap((l) => {
      const attempts = p.attempts.filter((a) => a.day === l.day);
      const latest = attempts.at(-1);
      if (p.status[l.day] === 'needs-revision')
        return [
          { day: l.day, due: now.toISOString(), reason: 'An assessment suggested another look.' },
        ];
      if (!latest) return [];
      const start = new Date(latest.date).getTime(),
        revised = p.revised[l.day] ? new Date(p.revised[l.day]).getTime() : 0;
      const next = [1, 3, 7, 14].map((n) => start + n * 86400000).find((t) => t > revised);
      return next && next <= now.getTime()
        ? [
            {
              day: l.day,
              due: new Date(next).toISOString(),
              reason: 'Time for a short recall check.',
            },
          ]
        : [];
    });
}
export function metrics(p: Profile) {
  const complete = lessons.filter((l) => covered(p, l.day)).length;
  const seconds = p.sessions.reduce((s, v) => s + v.seconds, 0);
  const independent = p.attempts.filter(
    (a) => !a.hinted && a.passed === a.total && a.total > 0,
  ).length;
  const days = new Set(
    p.sessions
      .filter((s) => s.seconds >= 60)
      .map((s) => new Date(s.date).toLocaleDateString('en-CA')),
  );
  let streak = 0;
  const cursor = new Date();
  if (!days.has(cursor.toLocaleDateString('en-CA'))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.toLocaleDateString('en-CA'))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return {
    complete,
    seconds,
    independent,
    streak,
    average: p.attempts.length
      ? Math.round(p.attempts.reduce((s, a) => s + a.score, 0) / p.attempts.length)
      : null,
  };
}
export const leetcode = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    slug: 'two-sum',
    requires: [3, 5],
    approach: 'Look up the complement with a hash map.',
  },
  {
    id: 53,
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    slug: 'maximum-subarray',
    requires: [3, 4],
    approach: 'Keep a best-ending-here sum with Kadane’s algorithm.',
  },
  {
    id: 704,
    title: 'Binary Search',
    difficulty: 'Easy',
    slug: 'binary-search',
    requires: [3, 10],
    approach: 'Halve a sorted array search range.',
  },
  {
    id: 20,
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    slug: 'valid-parentheses',
    requires: [9, 18],
    approach: 'Match each closing bracket with the latest opening.',
  },
  {
    id: 141,
    title: 'Linked List Cycle',
    difficulty: 'Easy',
    slug: 'linked-list-cycle',
    requires: [15, 16],
    approach: 'Compare fast and slow pointers.',
  },
  {
    id: 206,
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    slug: 'reverse-linked-list',
    requires: [15, 16],
    approach: 'Reverse next references with previous/current/next.',
  },
];
export function missingPrerequisites(p: Profile, required: number[]) {
  return required.filter((day) => !covered(p, day) || !p.attempts.some((a) => a.day === day));
}
export function tutorReply(day: number, question: string, hint = 0): string {
  const lesson = lessons[day - 1];
  const value = question.toLowerCase();
  if (/full solution|show solution/.test(value))
    return 'Open the coding challenge and choose “Show solution” to reveal the reference implementation. It will be recorded as guided practice.';
  if (/telugu/.test(value))
    return `Simple Telugu + English: ${lesson.analogy} First input ni choodu, output enti ani cheppu. Tarvata oka chinna example ni paper meeda step-by-step try cheyyi. “${lesson.title}” lesson lo “Think it through” section follow avvu. This is a saved study guide, not a live AI response.`;
  if (/complex|space|time|big.o/.test(value)) return lesson.complexity;
  if (/edge|fail|wrong|error/.test(value))
    return `Check this first: ${lesson.edge}\n\nTry the smallest allowed input, then a repeated or negative value if the task allows it. Run your code to see the actual result.`;
  if (/explain|simple|understand|what|again/.test(value))
    return `${lesson.analogy}\n\n${lesson.idea}\n\nTry this by hand: ${lesson.example}`;
  return [
    `Small clue: ${lesson.analogy}`,
    `Guiding question: ${lesson.manual}`,
    `Useful approach: ${lesson.better}`,
    `Start with these steps:\n${lesson.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
  ][Math.min(hint, 3)];
}
