# Google-only account and product upgrade

Updated 7 December 2026. The latest user correction is **Google sign-in only**. The website remains a GitHub/Vercel project that the user will publish themselves.

## Existing implementation audited

The starting repository was a React/TypeScript/Vite website with browser-local profiles, 45 static lesson records, 14 trace algorithms, Java/C++/C/Python visualization functions, a JavaScript worker, notes, mistakes, and analytics. It had no backend, authentication, database, live AI integration, or compiled-language execution service. Those limits are not retrospectively described as completed features.

The upgrade modifies that existing project. The 45-day lesson order, examples, test cases, visualizer, and learner records were retained. Original attached briefs remain as reference files; the user’s Google-only correction takes precedence over their username/password sections.

## Implemented

- [x] Google is the sole sign-in/automatic account-creation method.
- [x] Real server-side authorization-code flow, PKCE, nonce/state, encrypted flow cookie, Google ID-token verification, and callback handling.
- [x] Stable Google-subject identity with database uniqueness and no email-based account merging.
- [x] HttpOnly account session cookies, 12-hour/30-day policies, expiry handling, single/all-device sign-out, and individual session revocation.
- [x] Server ownership checks, parameterized SQL, same-origin CSRF checks, database-backed rate limits, request validation, and safe error responses.
- [x] Private PostgreSQL learner records, optimistic versions, preserved assessment history, explicit retake IDs, and duplicate-import prevention.
- [x] Additive SQL migration, migration lock, database backup helper, and environment example without real credentials.
- [x] Original logo/favicon, public welcome page, interactive algorithm preview, Google-only sign-in screen, privacy/terms, and official Google account-recovery link.
- [x] Central design tokens, dark/light/system modes, account-persisted theme, and locally bundled Inter/JetBrains Mono fonts.
- [x] Five-step onboarding covering the requested experience, language, goals, schedule, time zone, starting day, and earlier-progress import choices.
- [x] Seven lesson stages, separate implementation workspace, exactly three checkpoint questions, automatic code drafts, clear/restore controls, code copy, and saved snippets.
- [x] Account settings, optional cosmetic username, profile preferences, confirmed course reset, and confirmed deletion after recent Google sign-in.
- [x] Focus mode, global search, in-app reminders, optional explicitly permitted desktop reminders, and saved-state/error feedback.
- [x] Resumable visualization inputs and steps, selected-language synchronization, desktop panel width, mobile code/visual tabs, 2D fallback, and offscreen/demand 3D rendering.
- [x] Preserved earlier local records and a tested six-stage-to-seven-stage progress migration.
- [x] Updated README, Google/Vercel setup guide, and PostgreSQL-backed CI configuration.

## Scope distinctions

Local usernames/passwords, password visibility, password-reset forms, and local recovery codes are intentionally absent. They are superseded by Google-only sign-in. The optional profile username is not an authentication method. There is no second provider to link or unlink; Google connection management opens Google’s account page.

New private account data is stored on the server. Earlier local records had no authenticated ownership, and are left untouched rather than silently assigned or deleted. A learner must explicitly choose to import their own record. Google identity cannot prove ownership of those historical browser copies retroactively.

The database uses normalized accounts, identities, sessions, and operational records with an account-owned, versioned JSONB learning aggregate. It does not claim to have converted every curriculum/content object into a fully normalized LMS schema.

## Preserved limits

- JavaScript is the actual browser execution language. Java/C/C++/Python are viewable visualization functions, not deployed compilers.
- The study companion remains deterministic lesson guidance, not a live AI tutor. No AI API credential or provider is configured.
- Fourteen dedicated visual algorithms are implemented; the other topics use written walkthroughs. This is not a complete animation library for every subtopic in the original master brief.
- Daily advanced topics are concise introductions. Full AVL updates, every sorting/graph/DP variant, adaptive mock interviews, open-ended AI grading, and a separate initial diagnostic assessment remain outside this delivery.
- Browser test cases are inspectable, grades are personal learning evidence rather than tamper-proof certification, and LeetCode results are self-reported.
- Reminders run while the website is open; no background push, email, or automated database-retention job is provisioned.
- Optional 3D and keyboard/mobile flows are exercised, but no complete assistive-technology or independent security audit is claimed.
- A large optional Monaco chunk and upstream Zod annotation warnings remain non-blocking build notices.

## Local verification

| Check                                 | Actual result                                                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Frontend and server TypeScript        | Passed                                                                                                                         |
| ESLint                                | Passed                                                                                                                         |
| Core/course/trace checks              | 83 passed; includes all 45 reference tasks and 14 executed Python examples                                                     |
| API/security/database checks          | 23 passed against an isolated PostgreSQL 16 database, no skipped integration cases                                             |
| Browser scenarios                     | All 18 passed in the final full Google Chrome run                                                                              |
| Public/Google-only UI                 | Verified, including missing-configuration notice and initiating the server OAuth route                                         |
| Learner isolation                     | Real HTTP/database checks with separate internal test accounts; account-switch UI checked with API fixtures                    |
| Concurrent identity/username requests | Verified against database uniqueness constraints                                                                               |
| Session/CSRF/callback validation      | Expired sessions, state replay/cancellation, claim validation, cookie flags, and revocation checked                            |
| Stale/duplicate progress              | Rejected, with original history preserved                                                                                      |
| Learning and UI                       | Navigation, onboarding, themes, focus/search, scoring, code execution, mobile overflow, 3D, drafts, timer, and imports checked |
| Production frontend build             | Passed, including server type checking                                                                                         |
| Migration command                     | Executed successfully against the isolated test database                                                                       |
| Backup command                        | Executed successfully; private custom-format archive created                                                                   |
| Production dependency audit           | 0 vulnerabilities reported                                                                                                     |

Authenticated browser scenarios use explicit test-only API doubles. The PostgreSQL suite exercises the actual server handler separately. These are not successful live Google sign-ins.

## Credential-dependent checks still blocked

No Google client ID/secret, production database configuration, or deployed application origin was supplied. The following are **not** reported as passed:

- Real Google consent and successful authorization-code/token exchange.
- A real returning Google account through the complete browser/provider/server flow.
- Production cookie behavior on the actual Vercel/custom domain.
- A deployed Vercel callback and production database connection.
- Live AI integration or compiled-language execution.

The integration is implemented and fails clearly when configuration is missing. Follow `GOOGLE_SETUP.md` to activate it. No production data was reset, no real credentials were committed, and publication remains under the user’s control.

## GitHub delivery

Source repository: https://github.com/Hemanth18-12/DSA-Mastery-Lab. The existing initial commit is preserved, and the website source is added on top of that history. Local credentials, database backups, dependencies, build output, and test artifacts are excluded through `.gitignore`. Vercel publication remains a separate user-controlled step.
