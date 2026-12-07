# DSA Mastery Lab

**Learn. Think. Implement. Master. — Developed by Hemanth**

A DSA learning website for GitHub and Vercel, with **Google sign-in only**. It includes a public lesson preview, a 45-day course, account onboarding, private saved progress, and interactive algorithm traces.

## Start here

```sh
npm ci
npm run dev
```

Open **http://localhost:5173**. The welcome page and public lesson preview work immediately. To activate Google sign-in and private learning records, follow **[GOOGLE_SETUP.md](GOOGLE_SETUP.md)**. It explains Google Cloud, PostgreSQL, the five server environment variables, migrations, and Vercel setup.

```sh
cp .env.example .env
# Fill in your own server settings using GOOGLE_SETUP.md.
npm run db:migrate
npm run dev
```

Do not paste secrets into chat or put them in frontend code. No real OAuth credentials are included. A missing-configuration notice disables sign-in until the required service configuration exists.

There is no native/mobile app to install. The browser frontend and Vercel API routes live in this one repository. You control the GitHub push and publication.

## What changed

- An original programming/data-structure logo and favicon.
- A public welcome page with an interactive reversal preview, curriculum overview, and privacy/terms pages.
- Google-only authentication with a server redirect, state, nonce, PKCE, Google token verification, and HttpOnly account sessions.
- PostgreSQL account records keyed by Google subject, with private learner state and revocable sessions.
- Five-step onboarding covering experience, language, goals, daily schedule, time zone, starting day, and optional earlier-progress import.
- Centralized midnight/rose/lavender design tokens, real dark/light/system modes, and locally bundled Inter/JetBrains Mono fonts.
- Seven lesson stages: Understand, Think, Build Logic, Visualize, Implement, Practice, and Review.
- Focus mode, global search (`⌘K` / `Ctrl+K`), saved code snippets, account settings, session management, and useful in-app reminders.
- Actual saved-state feedback, automatic code drafts, conflict protection, explicit assessment retakes, and preserved original attempt history.
- Optional 3D uses demand rendering and pauses offscreen. Default 2D, mobile visualization/code tabs, and desktop panel-width controls remain usable without a powerful GPU.

The existing 45 daily lessons, three-question checkpoints, JavaScript worker, fourteen algorithm traces, Java/C++/C/Python reference code, prerequisite-aware LeetCode links, revision notes, mistake records, and analytics remain present.

## GitHub repository and Vercel deployment

Repository: [Hemanth18-12/DSA-Mastery-Lab](https://github.com/Hemanth18-12/DSA-Mastery-Lab).

To publish future source updates from this project folder:

```sh
git add .
git commit -m "Update DSA Mastery Lab"
git push origin main
```

In Vercel, import that repository and select this project as the Root Directory. If you pushed the parent workspace, select **dsa-mastery-lab**.

| Setting         | Value              |
| --------------- | ------------------ |
| Framework       | Vite               |
| Node.js         | 24.x               |
| Install         | `npm ci`           |
| Build           | `npm run build`    |
| Frontend output | `dist`             |
| Server function | `api/[...path].ts` |

Set `APP_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, and `DATABASE_URL` as **server** environment variables in Vercel. Register the exact production callback with Google and apply the migration to your database. See [the setup guide](GOOGLE_SETUP.md).

Deploy the source project, rather than uploading only `dist/`: authentication needs the API function. The SPA rewrite excludes `/api/` so private requests do not fall back to HTML. Vercel’s [Vite documentation](https://vercel.com/docs/frameworks/frontend/vite) and [Node.js function documentation](https://vercel.com/docs/functions/runtimes/node-js) describe these hosting components.

Vercel publication remains under your control; pushing the source does not configure Google credentials or a production database. A real Google consent/token exchange and deployed callback still require your credentials and origin; no live Google login is claimed as tested.

## Learning experience

The 45 days are a flexible route, not a deadline or a promise of mastery. Simple mode starts from everyday examples. Beginners can spend several sessions on an idea; the later tree, graph, and DP material may need teacher or parent guidance.

Each daily lesson contains its own explanation, example, manual reasoning, simple starting approach, improved logic, pseudocode, complexity, edge case, and coding task. The course retains the original topic order. Advanced bundled subjects are concise introductions, not separate exhaustive courses for every named subtopic.

Every checkpoint has exactly three questions:

| Question | Evidence                                                        | Marks |
| -------- | --------------------------------------------------------------- | ----- |
| 1        | Concept choice with an explanation after submission             | 20    |
| 2        | Reasoning/prediction choice with corrective feedback            | 30    |
| 3        | A returned JSON value checked by real JavaScript test execution | 50    |

Partial submissions are allowed. Clearing answers keeps a restorable in-page draft. Revealing a reference solution or requesting a hint records guided practice. Clicking Submit does not repeatedly append the same attempt; the learner can explicitly start another attempt. Original scores remain in history.

Reading can be marked Covered. The website does not infer complete pattern mastery, code complexity, or independent generalization from a single output-based score. No fake achievements or learner scores are seeded.

## Execution and visualization

The JavaScript coding worker runs actual learner-written code in a disposable browser worker with a two-second limit. Custom JSON experiments are separate from checkpoint scoring. The worker does not have page DOM access; it is a learning runner, not a production sandbox for hostile code or a strict per-worker memory quota. Run only code you trust.

Java, C++, C, and Python are reference functions for the visualization engine. They are not compiled by this deployment. Language changes preserve equivalent trace states through semantic operation mappings. Arbitrary user code is not claimed to drive the predefined visualizer.

Supported traces: running sum, maximum, linear search, binary search, bubble sort, array reversal, prefix sums, Kadane, fixed-window sum, stack operations, linked-list reversal, inorder tree traversal, graph BFS, and stair-counting DP. Other lessons use written walkthroughs when no appropriate dedicated animation exists.

The study companion uses predefined lesson guidance and progressive hints. It is not live AI, and does not certify arbitrary code. Extra test data is inspectable in browser assets. Personal progress is not a tamper-proof grading certificate. LeetCode results remain self-reported.

## Progress, privacy, and migration

The authenticated server is the source of saved learner progress. No Google token or long-lived authentication credential is put in localStorage. The browser stores the selected theme, unfinished timer seconds, and temporary unsaved code drafts. Code-draft recovery is scoped to the authenticated account; explicit sign-out clears that account’s temporary draft cache.

Wait for **All changes saved** before closing a tab. If a request fails, the work remains open with a retry/export message. Conflicting versions do not silently overwrite newer server data. Export your current work before reloading after a conflict. Draft recovery does not replace a deliberate backup.

The earlier local website’s records are preserved under their existing storage key. They are not silently assigned to a Google account. A learner can explicitly import their own earlier record or JSON export. Duplicate imported attempts are skipped. The six-stage lesson positions from the older format are mapped to the corresponding seven-stage positions.

The old local records had no authenticated ownership; this upgrade cannot prove that ownership retroactively. Take care on a shared browser. New server records are isolated by authenticated account ID.

Settings provides JSON export/import, optional profile username, display name, language, experience, goals, study duration, time zone, active sessions, single/all-device sign-out, confirmed course reset, and confirmed account deletion after recent Google sign-in. Google manages password recovery; there are no local password or recovery-code forms.

## Revision and reminders

Revision suggestions follow approximately 1, 3, 7, and 14 days after assessment evidence. Your notebook supports recall before reveal, personal notes, bookmarks, Markdown export, and print/PDF output. Mistakes retain the original answer and relevant feedback.

In-app reminders are configurable. Optional desktop notifications require an explicit click and browser permission. They run only while this website is open, using the learner’s selected schedule and time zone. There is no background push or email service.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run test:api
npm run build
npm run test:browser
```

`npm run test:api` always runs security unit tests. The database integration cases require a **separate test database**:

```sh
TEST_DATABASE_URL=postgresql://YOUR_TEST_CONNECTION npm run test:api
```

Do not point tests at a production database. The integration suite applies the additive schema and creates/deletes its own test accounts. The GitHub workflow provisions a disposable PostgreSQL service.

Browser tests use an installed Google Chrome by default. On another machine:

```sh
npx playwright install chromium
PLAYWRIGHT_CHANNEL=chromium npm run test:browser
```

Build before browser tests. Authenticated browser screens use explicit API test doubles; the backend suite separately checks the real HTTP handler against PostgreSQL. Neither is a real Google sign-in. See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for the final verification matrix and remaining limits.

## Source map

```text
api/[...path].ts              Vercel Node function entry
server/
  handler.ts                 Protected API and callback routing
  google.ts                  Google flow and verified identity checks
  security.ts                Cookies, flow encryption, CSRF, JSON limits
  database.ts                PostgreSQL identity/session/state operations
  config.ts                  Server-only environment validation
migrations/001_google_accounts.sql
scripts/migrate.ts           Additive migration runner
scripts/backup.mjs           Private PostgreSQL backup helper
src/
  PublicPages.tsx            Welcome, sign-in, onboarding, preview, policies
  Auth.tsx                   Session bootstrap and protected routes
  AccountSettings.tsx        Profile, data, session, and account controls
  theme.tsx, tokens.css      Centralized dark/light/system modes
  App.tsx                    Authenticated navigation and study timer
  CoursePages.tsx            Dashboard, roadmap, seven-stage lessons
  Implementation.tsx        Coding workspace before the checkpoint
  Assessment.tsx            Exactly three questions and actual scoring
  Visualizer.tsx, Scene.tsx  Real traces, source mapping, 2D/3D controls
  Productivity.tsx          Global search, reminders, saved snippets
  UtilityPages.tsx          Revision, mistakes, analytics, study guide
  store.ts                  Account-scoped state and versioned saves
  core/                     Curriculum, trace engine, validation, runner
public/runner.js             Disposable JavaScript worker
public/logo.svg              Original logo/favicon
```

Stack: React, TypeScript, Vite, Tailwind, Lucide, Zustand, Zod, Monaco, Three.js/React Three Fiber/Drei, Recharts, Node.js, Google’s authentication library, PostgreSQL/pg, and Playwright.

## Troubleshooting

- **Google button disabled:** complete every server setting in `GOOGLE_SETUP.md`; restarting the local server is needed after `.env` changes.
- **redirect_uri_mismatch:** register the exact `APP_URL` plus `/api/auth/callback` with Google. Keep the host and port consistent.
- **Google access blocked while testing:** add your Google account as an allowed test user in the consent-screen configuration.
- **Private pages redirect to sign-in:** confirm the cookie was accepted and the API has a working PostgreSQL connection.
- **Google callback succeeds but data fails:** apply `npm run db:migrate` to the correct database and check its TLS/connection settings.
- **Vercel shows HTML for API requests:** deploy the source with `api/` and `vercel.json`, not only the frontend build.
- **Saving conflict:** export this tab’s work; reload to read the newer server version.
- **3D unavailable:** use 2D. The same trace and step controls remain usable.
- **Code times out:** check loop boundaries and recursive base cases.
- **No study history:** end the timed session to save it.
- **No code score:** run the checkpoint tests and click Submit; custom input runs are unscored.

The course and visualization approach is original. The reference [Algo Lab](https://byte-sized-algorithms.vercel.app/) was consulted, and the six LeetCode links were verified against official problem pages in the initial delivery. The topic catalogue remains deliberately small and prerequisite-aware.
