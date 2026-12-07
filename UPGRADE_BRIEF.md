# DSA MASTERY LAB — PREMIUM UI/UX, AUTHENTICATION AND COMPLETE PRODUCT UPGRADE

## 1. Primary instruction

Act as a senior full-stack developer, professional UI/UX designer, cybersecurity engineer, authentication specialist, 3D visualization engineer, educational platform architect and quality assurance engineer.

Upgrade my existing DSA Mastery Lab application into a premium, professional, secure and fully functional DSA learning platform.

Do not restart the project unnecessarily.

First inspect the existing repository, frontend, backend, database, installed dependencies, curriculum, authentication system, visualization engine, APIs and implemented features.

Preserve all working functionality from my previous master development prompt.

All previous requirements remain mandatory, including:

- Complete 45-day DSA curriculum.
- Daily 90-minute study timetable.
- Pattern-based learning.
- Logic-building explanations.
- Algo Lab-inspired visualizations.
- Meaningful 3D algorithm animations.
- Synchronized multi-language code.
- Java, C, C++ and Python.
- Exactly three questions after every topic.
- Personalized answer evaluation.
- Real code execution.
- Prerequisite-aware LeetCode recommendations.
- AI tutoring.
- Daily progress tracking.
- Revision and mistake notebooks.
- Separate learner profiles.

This prompt adds further requirements and upgrades the existing product.

Do not remove previous functionality while redesigning the interface.

Implement the actual changes rather than giving me only a design suggestion or development plan.

---

## 2. Product identity

Application name: DSA Mastery Lab

Tagline: Learn. Think. Implement. Master.

Developer credit: Developed by Hemanth

Display the developer credit elegantly in the upper-right corner of the navigation header.

Create an original, recognizable logo using programming symbols and a minimal geometric design inspired by data structures.

The logo should work in the browser tab, navigation header, authentication pages and mobile layout.

Create an appropriate favicon.

The product must feel like a premium educational platform, not an ordinary college project or an automatically generated website.

---

## 3. Completely upgrade the color system

The current website should not appear excessively dark, dull, flat or monotonous.

Use a sophisticated combination of midnight black, deep charcoal, rose pink, soft lavender and warm white.

### Dark theme

- Main background: #0D0B12
- Secondary background: #131019
- Card background: #18141F
- Elevated surface: #211B2B
- Border: #302839
- Primary accent: #F4A9CA
- Primary hover: #F7BFDA
- Secondary accent: #C4B5FD
- Primary text: #F8F5FA
- Secondary text: #A39BAC
- Muted text: #756C80
- Success: #4ADE80
- Warning: #FBBF24
- Error: #FB7185

### Light theme

- Main background: #FCF8FB
- Secondary background: #F5EFF7
- Card background: #FFFFFF
- Elevated surface: #FFFFFF
- Border: #E8DDE9
- Primary accent: #A83F78
- Secondary accent: #7955B3
- Soft pink surface: #FCE7F3
- Primary text: #26202B
- Secondary text: #756A7D
- Success: #15803D
- Warning: #B45309
- Error: #BE123C

Implement the color system using centralized CSS variables or design tokens.

Do not hardcode colors independently across unrelated components.

Provide a working theme selector:

- Dark mode.
- Light mode.
- System preference.

Persist the learner's selected theme across sessions.

Avoid excessive gradients, excessively bright pink backgrounds, neon effects, pure-black cards without contrast and decorative animations that distract from studying.

Use pink primarily for important actions, active states and selected elements.

Use lavender as a secondary accent.

Use clear semantic colors for algorithm operations, errors, success and warnings.

Ensure accessible color contrast.

---

## 4. Typography and professional visual quality

Use Inter or Geist for the main interface.

Use JetBrains Mono for code and algorithm variables.

Create a consistent typography hierarchy with:

- Elegant page headings.
- Clear lesson titles.
- Readable body text.
- Consistent labels.
- Proper paragraph spacing.
- Readable code.
- Meaningful button labels.

Improve the entire website using:

- Consistent spacing.
- Balanced layouts.
- Refined shadows.
- Subtle borders.
- Carefully designed cards.
- Professional empty states.
- Skeleton loading states.
- Smooth hover interactions.
- Accessible focus states.
- Appropriate transitions.

Avoid oversized headings on every page.

Do not use generic dashboard cards unnecessarily.

Do not fill every available space with statistics.

Make the actual lesson content the primary focus.

---

## 5. Public welcome page

Before entering the learning dashboard, create a professional public welcome page.

The homepage should contain:

- DSA Mastery Lab branding.
- A strong headline about independent problem-solving.
- A short explanation of the 45-day learning journey.
- A meaningful interactive 3D algorithm preview.
- Start Your Journey button.
- Sign In button.
- Continue with Google option.
- Short curriculum preview.
- Core learning features.
- Supported programming languages.
- Pattern-based learning explanation.
- Developer credit.
- Privacy Policy and Terms links.

Use a lightweight 3D visualization of arrays, trees or connected algorithm nodes in the hero section.

The animation must be elegant, smooth and educational.

Do not add fake testimonials, fake student counts, fabricated ratings or fake achievements.

Do not allow visitors to access private learner information without authentication.

Public learning previews may be available, but personalized progress and submissions must require an authenticated account.

---

## 6. Professional authentication pages

Create dedicated pages for:

- Sign In.
- Create Account.
- Forgot Password.
- Reset Password.
- Account Recovery.
- Google Authentication Callback.
- Session Expired.

Use a professional split-screen layout on desktop.

Left section:

- Product branding.
- Short educational message.
- Lightweight 3D algorithm animation.
- Visual representation of the learning journey.
- Developed by Hemanth.

Right section:

- Authentication form.
- Clear labels.
- Friendly validation messages.
- Primary authentication button.
- Google Sign-In.
- Navigation between sign-in and registration.

On mobile, use a clean single-column layout.

The authentication page must not look like a basic HTML form.

Make every interaction functional.

---

## 7. Authentication methods

Support exactly these authentication methods:

1. Username and password.
2. Sign in with Google.

Google must be the only social authentication provider.

Do not add Facebook, GitHub, Microsoft, Apple or other social login providers.

Do not require email-address-based registration or email OTP authentication.

Local users should register using:

- Full name.
- Unique username.
- Password.
- Confirm password.

Google users should authenticate directly using their existing Google account.

Do not require Google users to create another password unless they explicitly choose to add local authentication to their account.

Google may provide an email address as part of the verified identity profile, but it must not become a mandatory email-login workflow.

---

## 8. Registration requirements

Implement real user registration connected to the backend and database.

Required fields:

- Full name.
- Username.
- Password.
- Confirm password.

Validate all fields on both frontend and backend.

Username requirements:

- Minimum 3 characters.
- Maximum 30 characters.
- Allow letters, numbers, underscores and appropriate supported characters.
- Remove accidental surrounding whitespace.
- Use consistent case-insensitive uniqueness rules.
- Reject reserved usernames where necessary.

Prevent duplicate usernames.

Check username availability with reasonable debouncing and server-side validation.

Show useful messages such as:

- Username available.
- Username already taken.
- Choose another username.

Enforce uniqueness at the database level, not only through frontend checks.

Handle simultaneous registration attempts correctly.

Do not allow repeated button clicks to create multiple accounts.

Disable submission while registration is processing.

Use database transactions and appropriate unique constraints.

Password requirements:

- Minimum 8 characters, with longer passwords encouraged.
- Support password-manager-generated passwords.
- Allow paste into password fields.
- Show a useful password-strength indicator.
- Check confirmation matches.
- Reject commonly compromised passwords where a safe implementation is available.
- Never silently truncate passwords.

Do not enforce unnecessary password rules that make password managers difficult to use.

---

## 9. Show password and hide password

Add a functional eye icon inside every applicable password field.

Support:

- Show password.
- Hide password.
- Show confirm password.
- Hide confirm password.
- Keyboard accessibility.
- Clear accessible labels.
- Correct focus behavior.
- No unexpected clearing of entered values.

Password visibility should default to hidden.

When users toggle visibility, preserve the current password input.

Never send passwords to analytics, logging services or error-reporting systems.

---

## 10. Remember Me and persistent login

Provide a working Remember Me checkbox.

When selected, maintain the authenticated session across browser restarts for an appropriate configurable period.

When not selected, use a shorter session policy.

Use secure session handling.

Important:

Remember Me must remember the authenticated session, not store the user's plaintext password.

Never store passwords in:

- localStorage.
- sessionStorage.
- Cookies.
- Browser application state after authentication.
- Application logs.
- Plaintext database columns.

Use browser-compatible autocomplete attributes so trusted browser password managers can offer to remember credentials.

Implement appropriate session expiration and renewal.

Provide:

- Sign out.
- Sign out from all devices.
- Session expiration handling.
- Safe redirection to the login page.
- Restoration of the last learning topic after reauthentication.

Use Secure and HttpOnly cookies in production where appropriate.

Implement appropriate SameSite settings and CSRF protection according to the authentication architecture.

Do not store long-lived sensitive authentication credentials in localStorage.

---

## 11. Google Sign-In integration

Implement actual Google Sign-In using a supported Google OpenID Connect or OAuth authentication flow.

Use an official Google-compatible authentication integration.

Follow current official Google authentication documentation.

The Continue with Google button must initiate a real authentication flow, not a simulated login.

Implement:

- Google client configuration.
- Secure redirect handling.
- Callback processing.
- Server-side token verification.
- Issuer validation.
- Audience validation.
- Expiration validation.
- State or nonce validation where applicable.
- PKCE where required by the chosen flow.
- Error handling.
- Cancelled login handling.
- Duplicate-account prevention.

Use Google's stable provider subject identifier as the primary external identity key.

Store a unique combination of authentication provider and provider user ID.

If a Google user signs in again, load their existing account and learning progress.

Never create a new learner profile on every Google login.

Do not automatically merge accounts merely because an unverified email address matches.

Provide a secure account-linking flow requiring appropriate authentication and confirmation.

If a new Google user does not have a username, allow them to choose an available username during onboarding.

Use the Google profile name and profile image only where appropriate.

Never request unnecessary Google permissions.

Do not request Gmail, Drive, contacts or unrelated Google scopes.

The authentication integration should request only the identity information needed for signing in.

Store client secrets securely on the backend.

Provide environment configuration and setup instructions for Google authentication.

If Google credentials are missing, clearly show that Google authentication needs configuration. Never pretend the integration works.

---

## 12. Forgot Password and account recovery

Because local accounts use usernames instead of mandatory email addresses, implement a secure recovery method that does not depend on email OTP.

Generate secure one-time recovery codes during local account creation or account security setup.

Display the recovery codes once and instruct the user to store them safely.

Store only secure hashes of recovery codes.

Allow password reset using:

- Username.
- Valid unused recovery code.
- New password.
- Confirm new password.

Invalidate recovery codes after use.

Rate-limit recovery attempts.

Do not expose whether a recovery request is associated with an existing account unnecessarily.

Allow authenticated users to regenerate recovery codes after confirming their identity.

For Google-only accounts, redirect users toward Google's official account recovery process when appropriate.

Do not allow passwords to be recovered or displayed from the database.

Passwords can only be reset.

After a successful password reset, invalidate appropriate existing sessions.

Do not introduce insecure security questions or an administrator password bypass.

---

## 13. Backend authentication security

Implement secure authentication using the existing backend architecture.

Use an appropriate password hashing algorithm such as Argon2id or a securely configured bcrypt implementation.

Apply:

- Authentication guards.
- Authorization checks.
- Input validation.
- Secure session management.
- Session revocation.
- Rate limiting.
- Protection against brute-force attempts.
- CSRF protection where required.
- XSS prevention.
- Secure HTTP headers.
- Safe CORS configuration.
- SQL injection prevention.
- Secure error handling.

Do not expose internal stack traces or secrets to users.

Use production-safe environment variables.

Provide an .env.example file containing placeholders only.

Never commit actual credentials, OAuth client secrets, database passwords or AI API keys.

Protect all private backend endpoints.

Authorization must be enforced by the backend. Hiding a button on the frontend is not sufficient protection.

---

## 14. Prevent duplicate accounts and duplicate learning records

Implement database constraints to prevent duplication of:

- Usernames.
- Google external identities.
- Assessment submissions caused by repeated requests.
- Topic completion records.
- Pattern progress records.
- LeetCode tracking entries.
- Daily study completion records.

Use idempotent operations where appropriate.

A repeated request must not accidentally increase the completed-topic count or LeetCode accepted count.

Use unique composite constraints for records such as:

- Learner ID and lesson ID.
- Learner ID and pattern ID.
- Learner ID and LeetCode problem ID.
- Authentication provider and external provider ID.

Allow intentional assessment retakes while distinguishing separate attempt IDs from accidental duplicate submissions.

Do not overwrite original assessment history.

---

## 15. Personalized onboarding after login

When a learner logs in for the first time, open a professional onboarding experience.

Do not immediately dump the entire dashboard on a new learner.

Create a short onboarding wizard.

### Step 1: Welcome

Welcome the learner using their chosen display name.

Explain the purpose of the 45-day programme.

### Step 2: Experience level

Allow selection:

- Beginner.
- Familiar with programming.
- Familiar with basic DSA.
- Intermediate.
- Preparing for interviews.

### Step 3: Preferred programming language

Support:

- Java.
- C++.
- C.
- Python.

Use Java as the default.

Allow changing the language later.

### Step 4: Main learning goal

Allow selection:

- Logic building.
- Interview preparation.
- Competitive programming.
- Pattern recognition.
- GATE preparation.
- Complete DSA mastery.

Allow multiple selections.

### Step 5: Study schedule

Default to:

- 45 days.
- 90 minutes daily.
- 6:30 PM to 8:00 PM.

Allow customization without losing the original recommended schedule.

### Step 6: Starting point

Provide options:

- Start from Day 1.
- Take a short knowledge assessment.
- Continue from a specific day.
- Import previous learning progress.

### Step 7: Start Journey

Create the learner's personalized study plan.

Store onboarding completion.

Do not show onboarding repeatedly after every login.

Returning users should go directly to their last learning position or dashboard.

---

## 16. Resume learning automatically

Whenever a user signs in again, restore:

- Current day.
- Current topic.
- Last completed learning step.
- Selected programming language.
- Unfinished assessment answers.
- Saved code.
- Revision status.
- Current study schedule.
- Theme preference.
- Relevant visualization input and position where applicable.

Provide a prominent Continue Learning button.

Do not reset the course after logout, refresh or browser restart.

Save progress to the database.

Use local draft persistence for unsaved non-sensitive work where appropriate, but make the server the authoritative source of authenticated learner progress.

Display a useful saved-state indicator.

---

## 17. Improve the main dashboard

Redesign the dashboard into a professional personal learning workspace.

Include:

- Personalized welcome message.
- Continue Learning.
- Current day out of 45.
- Today's learning objective.
- Next scheduled study session.
- Daily timetable.
- Current topic and pattern.
- Course completion.
- Actual assessment history.
- Logic-building improvement.
- Pattern-recognition improvement.
- Revision due today.
- Independent problems solved.
- LeetCode progress.
- Recent mistakes.
- Recent activity.

Organize the dashboard by importance.

The learner should immediately understand what to study next.

Do not overwhelm the learner with too many metrics.

Use lightweight, meaningful visuals rather than decorative statistics.

Provide appropriate empty states when a new learner has no progress.

Never populate fake personal scores.

---

## 18. Premium learning workspace redesign

Improve the lesson page considerably.

Use a distraction-free, professional layout.

### Header

Include:

- Current day.
- Topic title.
- Lesson progress.
- Language selector in the upper-right area.
- Theme selector.
- Focus mode.
- Developer credit.

### Main learning area

Provide clear learning stages:

1. Understand.
2. Think.
3. Build Logic.
4. Visualize.
5. Implement.
6. Practice.
7. Review.

Display one learning stage at a time when appropriate.

Allow the student to move between completed stages.

Do not make the lesson a huge wall of text.

### Animation and code area

Provide synchronized side-by-side visualization and code.

Support Java, C, C++ and Python.

When the language changes, update the actual code and corresponding line highlighting.

Maintain the equivalent algorithm state.

Provide:

- Play and pause.
- Previous and next step.
- Animation speed.
- Timeline.
- Custom input.
- Reset.
- Fullscreen.
- Camera controls where appropriate.
- Variable inspection.
- Current execution explanation.

Use a clear, balanced layout in which code remains readable.

Support resizable panels.

Provide a mobile-friendly tab layout.

---

## 19. Improve the 3D visualizations

Inspect Algo Lab again:

https://byte-sized-algorithms.vercel.app/

Study its educational approach and create original visualizations inspired by its useful features.

Improve the quality of the existing 3D scenes.

Use:

- Clean geometric forms.
- Soft lighting.
- Readable text labels.
- Meaningful movement.
- Subtle depth.
- Smooth pointer transitions.
- Clear node connections.
- Precise highlighting.
- Appropriate camera positioning.
- Consistent data structure representations.

Avoid unnecessary rotating backgrounds, dramatic camera movement and random floating objects.

Animations must explain actual algorithm operations.

Use clear colors for:

- Unprocessed data.
- Current operation.
- Processed data.
- Rejected or invalid states.
- Final result.

Do not depend on color alone. Use labels and other visual indicators.

Use actual execution traces to control the animation.

Add a 2D fallback for low-performance devices.

Provide reduced-motion support.

Pause rendering when the visualization is not visible where appropriate.

Prevent memory leaks and excessive GPU usage.

---

## 20. Add a Focus Mode

Create a distraction-free Focus Mode for studying.

When enabled:

- Collapse the sidebar.
- Hide unnecessary dashboard metrics.
- Expand the lesson area.
- Keep the animation and code visible.
- Provide a small study timer.
- Keep AI assistance accessible.
- Show only relevant navigation.

Allow exiting Focus Mode at any time.

Persist this preference when appropriate.

---

## 21. Improve the three-question assessment experience

After every completed topic, present exactly three questions.

Question 1: Concept understanding — 20 marks.

Question 2: Logic building — 30 marks.

Question 3: Independent coding and optimization — 50 marks.

Each question must have its own answer box or coding editor immediately below it.

Do not group all answers at the bottom.

Save drafts automatically.

Allow:

- Run Code.
- Submit Answer.
- Request Hint.
- Clear Answer.
- Restore Draft.

Do not automatically reveal the full solution.

After submission, evaluate the student's actual work.

Show:

- Total score.
- Marks per question.
- Correct reasoning.
- Incorrect reasoning.
- Java or selected-language mistakes.
- Failed test cases.
- Complexity mistakes.
- Corrected code.
- Small dry run.
- How to discover the correct logic.
- Recommended revision.

Use supportive but strict feedback.

If the learner gets a low score, explain the underlying weakness instead of immediately forcing another long assessment.

Never ask an assessment question requiring a pattern that has not been taught.

---

## 22. Improve LeetCode recommendations

Continue following the prerequisite-aware recommendation system from the original prompt.

Only unlock LeetCode problems when every required concept for the intended solution has been covered.

Before recommending a problem:

- Verify its problem number.
- Verify its title.
- Verify its difficulty.
- Verify its official URL.
- Check all required concept IDs.
- Check that the representative teaching example has been completed.

Provide only two or three meaningful problems.

Show:

- Problem number.
- Title.
- Difficulty.
- Direct LeetCode link.
- Attempted status.
- Accepted status.
- Independent or hint-assisted status.

Do not reveal the solution automatically.

Prevent duplicate accepted counts.

Distinguish self-reported acceptance from verified acceptance.

Do not pretend to have submitted code to LeetCode without an authorized integration.

---

## 23. Profile and account settings

Create a professional profile page.

Include:

- Profile image or avatar.
- Full name.
- Username.
- Preferred programming language.
- Experience level.
- Study goal.
- Daily study duration.
- Theme.
- Time zone.
- Account creation date.
- Learning progress.

Provide account settings for:

- Edit profile.
- Change username.
- Change password.
- Manage Google account connection.
- Manage recovery codes.
- Manage active sessions.
- Sign out from all devices.
- Export learning progress.
- Reset course progress with confirmation.
- Delete account with appropriate authentication and confirmation.

Never allow one learner to access another learner's data.

Support independent users even when they use the same computer.

Use the authenticated user ID for all progress-related operations.

---

## 24. Notifications and revision reminders

Create an in-app notification center.

Provide useful notifications for:

- Today's study session.
- Pending revision.
- Upcoming assessment.
- Unfinished topic.
- Repeated mistakes.
- Completed learning milestones.

Do not create unnecessary notifications.

Do not require an email notification service.

Browser notifications should be optional and require explicit user permission.

Allow learners to disable reminders.

Use the learner's selected time zone.

Clearly document whether reminders work only while the app is open or through an actual background notification service.

---

## 25. Search and productivity features

Add a global search feature for:

- Topics.
- Algorithms.
- Patterns.
- Practice problems.
- Revision notes.
- Mistake notebook entries.

Support keyboard shortcuts where appropriate.

Add:

- Bookmarks.
- Recently visited lessons.
- Saved code snippets.
- Copy code.
- Keyboard navigation.
- Fullscreen learning.
- Lesson notes.
- Personal revision checklist.
- Progress import and export.

All buttons must perform actual operations.

Do not use placeholder interactions.

---

## 26. Preserve previous learning requirements

Do not replace our established curriculum with a different course.

Retain all 45 days and our previous learning sequence.

Retain:

- Minimum definitions.
- Simple English.
- Logic building before code.
- Brute-force reasoning.
- Optimized reasoning.
- Correct implementation.
- Small dry runs.
- Pattern-recognition conditions.
- Complexity analysis.
- Relevant edge cases.
- Exactly three assessment questions.
- Prerequisite-aware LeetCode practice.

Do not add unnecessary animations simply because the website supports 3D.

The most important goal is to improve independent problem-solving ability.

---

## 27. Performance and responsiveness

Optimize the website for desktop, MacBook, tablet and mobile.

Implement:

- Lazy loading of heavy 3D components.
- Code splitting.
- Efficient state management.
- Optimized assets.
- Proper loading states.
- WebGL fallback.
- Reduced-motion mode.
- Responsive navigation.
- Efficient database queries.
- Appropriate caching.
- Error boundaries.

Avoid loading every 3D scene simultaneously.

Do not allow the animation engine to make the website slow during ordinary reading or coding.

Ensure the interface remains usable even when the AI service or visualization engine is unavailable.

---

## 28. Data privacy and database migration

Inspect the existing database before changing its schema.

Create proper migrations for new authentication, profile, session and onboarding functionality.

Preserve existing learner progress.

Do not delete or reset existing records.

Add the required fields and constraints safely.

Handle migration conflicts explicitly.

Provide database backup instructions before destructive operations.

Never run destructive production database reset commands without explicit authorization.

Ensure each learner's data remains private.

Provide transparent explanations of what learner data is stored and why.

Do not send passwords, tokens or unrelated private data to the AI tutor.

---

## 29. Mandatory end-to-end testing

Before declaring the upgrade complete, test all of the following:

### Authentication

- Valid registration.
- Invalid registration.
- Duplicate username rejection.
- Case-insensitive username duplication.
- Password confirmation.
- Show and hide password.
- Successful login.
- Failed login.
- Remember Me.
- Logout.
- Session expiry.
- Password recovery.
- Recovery code invalidation.
- Google Sign-In.
- Returning Google users.
- Duplicate Google account prevention.
- Account linking.
- Authentication guards.

### Learner isolation

Create two test learner accounts.

Verify that:

- Each has independent progress.
- Each has independent assessment history.
- Each has independent notes.
- One learner cannot access another learner's private API records.
- Logging out and signing into another account does not display the previous learner's information.

### Learning features

Test:

- Onboarding.
- Resume learning.
- All navigation pages.
- Theme switching.
- Theme persistence.
- Language switching.
- Code synchronization.
- Visualization playback.
- Code execution.
- Assessment submission.
- Duplicate submission prevention.
- Progress updates.
- Revision tracking.
- LeetCode prerequisite enforcement.
- AI tutor.
- Non-AI fallback.
- Focus Mode.
- Search.
- Mobile responsiveness.

### Technical checks

Run:

- TypeScript type checking.
- Linting.
- Unit tests.
- Integration tests.
- End-to-end tests.
- Production build.

Inspect browser console errors and network errors.

Fix actual issues discovered during testing.

Do not report successful tests unless they were executed.

If Google credentials or external AI credentials are unavailable, clearly mark those integration tests as blocked rather than passed.

---

## 30. Final development instructions

Do not respond only with a proposed design.

Inspect the existing project and implement the actual changes.

Work in this order:

1. Audit the existing implementation.
2. Upgrade the centralized design system.
3. Improve the welcome page.
4. Implement professional authentication pages.
5. Implement secure username and password authentication.
6. Implement Google authentication.
7. Prevent duplicate users and records.
8. Implement persistent sessions.
9. Implement personalized onboarding.
10. Improve dashboard design.
11. Improve lesson and visualization workspaces.
12. Improve assessments and feedback.
13. Add profile settings and productivity features.
14. Verify all previous learning requirements.
15. Run tests and fix errors.
16. Provide a complete implementation report.

Do not remove working features.

Do not create fake buttons.

Do not simulate login.

Do not simulate Google authentication.

Do not fake code execution.

Do not use fake progress.

Do not invent completed tests.

Do not ask for approval for routine development decisions.

If an external credential is required, create the correct integration, provide configuration instructions and clearly identify the missing credential.

If a development limitation prevents completing a requirement, document the actual blocker and preserve all completed work.

Deliver:

- Updated working frontend.
- Updated working backend.
- Database migrations.
- Secure authentication.
- Google authentication configuration.
- Professional dark and light themes.
- Complete onboarding.
- Persistent learner sessions.
- Improved dashboard.
- Improved 3D learning workspace.
- Complete previous DSA functionality.
- Updated README.
- Environment configuration example.
- Test results.
- Known limitations.
- Exact startup commands.

The final application must look polished, professional, classic, modern and consistent.

It should provide an educational experience superior to an ordinary tutorial website through structured teaching, meaningful visualization, personalized logic building and genuine independent coding practice.

The application name must remain DSA Mastery Lab.

The developer credit must remain Developed by Hemanth.

Start inspecting and upgrading the existing project now.