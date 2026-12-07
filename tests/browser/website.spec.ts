import { test, expect } from '@playwright/test';
import { authenticated } from './fixtures';
const routes = [
  '/dashboard',
  '/roadmap',
  '/learn/1',
  '/visualizer',
  '/patterns',
  '/playground',
  '/practice',
  '/leetcode',
  '/assessments',
  '/notebook',
  '/mistakes',
  '/analytics',
  '/tutor',
  '/settings',
];
test('Public welcome and Google-only sign-in protect all learner pages', async ({ page }) => {
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({
      json: { configured: false, missing: ['GOOGLE_CLIENT_ID', 'DATABASE_URL'], user: null },
    }),
  );
  await page.goto('/');
  await expect(page.locator('main h1')).toContainText('Learn how to think');
  await page.goto('/learn/3');
  await expect(page).toHaveURL(/\/signin\?returnTo=/);
  await expect(
    page.getByRole('button', { name: 'Continue with Google', exact: true }),
  ).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('Google sign-in needs setup');
  await expect(page.locator('input[type=password]')).toHaveCount(0);
  await expect(page.getByText('Username and password', { exact: true })).toHaveCount(0);
  await page.goto('/recovery');
  await expect(page.getByRole('link', { name: 'Open Google Account Recovery' })).toHaveAttribute(
    'href',
    'https://accounts.google.com/signin/recovery',
  );
  await page.goto('/');
  await page.screenshot({ path: '.local/upgrade-welcome-light.png', fullPage: true });
});
test('Google button starts the actual server route with the chosen session policy', async ({
  page,
}) => {
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({ json: { configured: true, user: null } }),
  );
  let initiated = '';
  await page.route('**/api/auth/google?**', (route) => {
    initiated = route.request().url();
    return route.fulfill({
      contentType: 'text/html',
      body: 'OAuth endpoint intercepted by browser test.',
    });
  });
  await page.goto('/signin?returnTo=%2Flearn%2F3');
  await page.getByRole('checkbox', { name: 'Keep me signed in for up to 30 days' }).check();
  await page.getByRole('button', { name: 'Continue with Google', exact: true }).click();
  await expect.poll(() => initiated).toContain('remember=1');
  expect(new URL(initiated).searchParams.get('returnTo')).toBe('/learn/3');
});
test('All fourteen authenticated learning pages render without page errors', async ({ page }) => {
  await authenticated(page);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const path of routes) {
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();
  }
  expect(errors).toEqual([]);
  await page.goto('/dashboard');
  await page.screenshot({ path: '.local/upgrade-dashboard-dark.png', fullPage: true });
});
test('First-time Google learner completes onboarding once and resumes their chosen day', async ({
  page,
}) => {
  const state = await authenticated(page, { onboard: false });
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/onboarding/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Intermediate', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Python', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Interview preparation', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('combobox', { name: 'Starting day' }).selectOption('3');
  await page.getByRole('button', { name: 'Start my journey', exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/3/);
  await expect.poll(() => state.profile.onboardingComplete).toBe(true);
  expect(state.profile.language).toBe('python');
  expect(state.profile.status['1']).toBeUndefined();
  await page.reload();
  await expect(page.locator('main h1')).toContainText('Arrays');
});
test('Dark, light, and system themes persist in the account', async ({ page }) => {
  const state = await authenticated(page);
  await page.goto('/dashboard');
  const theme = page.getByRole('combobox', { name: 'Theme', exact: true });
  await theme.selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(() => state.profile.theme).toBe('light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.screenshot({ path: '.local/upgrade-dashboard-light.png', fullPage: true });
  await theme.selectOption('system');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
test('Visualizer restores exact steps and preserves code state when languages change', async ({
  page,
}) => {
  const state = await authenticated(page);
  await page.goto('/visualizer');
  const explanation = page.locator('.execution-explanation p');
  const first = await explanation.textContent();
  await page.getByRole('button', { name: 'Next step', exact: true }).click();
  const next = await explanation.textContent();
  expect(next).not.toBe(first);
  await page.getByRole('combobox', { name: 'Code language' }).selectOption('python');
  await expect(explanation).toHaveText(next!);
  await expect(page.locator('.executing')).toHaveCount(1);
  await page.getByRole('button', { name: 'Previous step', exact: true }).click();
  await expect(explanation).toHaveText(first!);
  await page.getByRole('textbox', { name: 'Custom input numbers' }).fill('9, 1, 3');
  await page.getByRole('button', { name: 'Apply input' }).click();
  await expect(page.getByRole('alert')).toContainText('sorted');
  await page.getByRole('textbox', { name: 'Custom input numbers' }).fill('1, 3, 9');
  await page.getByRole('button', { name: 'Apply input' }).click();
  await page.getByRole('slider', { name: 'Execution timeline' }).fill('2');
  await expect.poll(() => state.profile.visualizerState.binary?.at).toBe(2);
  await page.reload();
  await expect(page.locator('.step-count')).toContainText('3 /');
});
test('Actual JavaScript worker reports passing, failing, syntax, and timed-out runs', async ({
  page,
}) => {
  await authenticated(page);
  await page.goto('/dashboard');
  const run = async (code: string) =>
    page.evaluate(
      async (code) =>
        new Promise<any>((resolve) => {
          const worker = new Worker('/runner.js');
          const id = setTimeout(() => {
            worker.terminate();
            resolve({ timeout: true });
          }, 2200);
          worker.onmessage = (e) => {
            clearTimeout(id);
            worker.terminate();
            resolve(e.data);
          };
          worker.postMessage({
            code,
            tests: [
              { input: [2, 3], expected: 5 },
              { input: [], expected: 0 },
            ],
          });
        }),
      code,
    );
  expect(
    (await run('function solve(input){return input.reduce((a,b)=>a+b,0)}')).results.every(
      (r: any) => r.passed,
    ),
  ).toBe(true);
  expect((await run('function solve(){return 99}')).results.every((r: any) => !r.passed)).toBe(
    true,
  );
  expect((await run('function solve(){return (}')).error).toBeTruthy();
  expect((await run('function solve(){while(true){}}')).timeout).toBe(true);
});
test('Assessment submissions persist and repeated clicks cannot duplicate an attempt', async ({
  page,
}) => {
  const state = await authenticated(page);
  await page.goto('/assessments');
  await expect(page.locator('.monaco-editor')).toBeVisible();
  await page.getByLabel('Exactly n seconds', { exact: true }).check();
  await page.getByLabel('16', { exact: true }).check();
  await page.getByRole('button', { name: 'Show solution', exact: true }).click();
  await page.getByRole('button', { name: 'Load into editor' }).click();
  await page.getByRole('button', { name: 'Run all tests', exact: true }).click();
  await expect(page.locator('.test-results')).toContainText('4 / 4 tests passed');
  await page.getByRole('button', { name: 'Submit answers', exact: true }).click();
  await expect(page.locator('.assessment-submit')).toContainText('80 / 100');
  await expect.poll(() => state.profile.attempts.length).toBe(1);
  await expect(page.getByRole('button', { name: 'Attempt saved', exact: true })).toBeDisabled();
  await page.reload();
  await expect(page.getByLabel('Exactly n seconds', { exact: true })).toBeChecked();
  await page.goto('/analytics');
  await expect(page.locator('.attempt-table')).toContainText('80/100');
  await page.goto('/mistakes');
  await expect(page.locator('.mistake-card')).toHaveCount(1);
});
test('Custom JSON runs independently and code snippets can be saved', async ({ page }) => {
  const state = await authenticated(page);
  await page.goto('/playground');
  await page.getByRole('button', { name: 'Show solution', exact: true }).click();
  await page.getByRole('button', { name: 'Load into editor' }).click();
  await page.getByText('Try your own JSON input', { exact: true }).click();
  await page.getByLabel('Custom JSON input', { exact: true }).fill('10');
  await page.getByRole('button', { name: 'Run custom input', exact: true }).click();
  await expect(page.locator('.custom-output pre')).toHaveText('55');
  await expect(page.locator('.test-results')).toHaveCount(0);
  await page.getByRole('button', { name: 'Save code snippet', exact: true }).click();
  await expect.poll(() => Object.keys(state.profile.snippets).length).toBe(1);
  await page.goto('/snippets');
  await expect(page.locator('.snippet-card')).toContainText('return input');
});
test('Global search, focus mode, and notifications perform real navigation', async ({ page }) => {
  await authenticated(page);
  await page.goto('/dashboard');
  await expect(page.locator('main h1')).toBeVisible();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('textbox', { name: 'Search all your learning' }).fill('Kadane');
  await page.getByRole('button', { name: /Subarrays.*Lesson/ }).click();
  await expect(page).toHaveURL(/\/learn\/4/);
  await page.getByRole('button', { name: 'Enter focus mode' }).click();
  await expect(page.locator('.app-shell')).toHaveClass(/focus-mode/);
  await expect(page.locator('.sidebar')).toBeHidden();
  await page.getByRole('button', { name: 'Exit focus mode' }).click();
  await expect(page.locator('.sidebar')).toBeVisible();
  await page.getByRole('button', { name: 'Learning notifications', exact: true }).click();
  await expect(page.locator('.notification-panel')).toContainText('Your next little step');
});
test('Signing out and switching Google accounts never displays the previous learner record', async ({
  page,
}) => {
  const state = await authenticated(page, {
    profile: { notes: { 3: 'PRIVATE NOTE FOR FIRST ACCOUNT' } },
  });
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto('/notebook');
  await expect(page).toHaveURL(/\/signin/);
  await expect(page.locator('body')).not.toContainText('PRIVATE NOTE');
  state.switchAccount();
  await page.goto('/notebook');
  await expect(page.locator('.empty-state')).toContainText('Your notebook starts');
  await expect(page.locator('body')).not.toContainText('PRIVATE NOTE');
});
test('Server conflict is shown without replacing this tab’s unsaved work', async ({ page }) => {
  const state = await authenticated(page);
  await page.goto('/learn/3');
  await page.getByRole('button', { name: 'Think it through', exact: false }).click();
  state.conflict();
  await page
    .getByRole('textbox', { name: 'Write or sketch your idea.' })
    .fill('Keep my reasoning in this tab');
  await expect(page.locator('.save-warning')).toContainText('another tab');
  await expect(page.getByRole('textbox', { name: 'Write or sketch your idea.' })).toHaveValue(
    'Keep my reasoning in this tab',
  );
});
test('Expired sessions redirect to Google sign-in and do not keep private screens open', async ({
  page,
}) => {
  const state = await authenticated(page);
  await page.goto('/learn/3');
  state.expire();
  await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
  await expect(page).toHaveURL(/\/session-expired/);
  await expect(
    page.getByRole('button', { name: 'Continue with Google', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.main-nav')).toHaveCount(0);
});
test('Timer seconds survive refresh and only saved sessions enter analytics', async ({ page }) => {
  const state = await authenticated(page);
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Start study timer', exact: true }).click();
  await expect(page.locator('.timer-chip')).toContainText('00:02', { timeout: 5000 });
  await page.getByRole('button', { name: 'Pause study timer', exact: true }).click();
  const recorded = (await page.locator('.timer-chip').textContent())!.trim();
  await page.reload();
  await expect(page.locator('.timer-chip')).toContainText(recorded);
  await page.goto('/learn/1');
  await page.getByRole('button', { name: 'End study session', exact: true }).click();
  await expect.poll(() => state.profile.sessions.length).toBe(1);
  await page.goto('/analytics');
  const [minutes, seconds] = recorded.split(':').map(Number);
  await expect(page.locator('.activity-list')).toContainText(`${minutes}m ${seconds}s`);
});
test('Dark and light mobile screens fit the viewport, with mobile visualizer tabs', async ({
  page,
}) => {
  await authenticated(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/signin', '/dashboard', '/learn/3', '/visualizer', '/settings']) {
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.goto('/visualizer');
  await page.getByRole('tab', { name: 'Code', exact: true }).click();
  await expect(page.locator('.source-panel')).toBeVisible();
  await expect(page.locator('.visual-stage')).toBeHidden();
  await page.getByRole('tab', { name: 'Visualization', exact: true }).click();
  await expect(page.locator('.visual-stage')).toBeVisible();
  await page.goto('/dashboard');
  await page.screenshot({ path: '.local/upgrade-mobile-dark.png', fullPage: true });
  await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption('light');
  await page.screenshot({ path: '.local/upgrade-mobile-light.png', fullPage: true });
});
test('Actual 3D rendering works with centralized theme colors', async ({ page }) => {
  await authenticated(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/visualizer');
  await page.getByRole('button', { name: 'Switch to 3D', exact: true }).click();
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
  await page.screenshot({ path: '.local/upgrade-3d.png', fullPage: true });
});
test('Progress export and import merge into the authenticated account without creating another account', async ({
  page,
}) => {
  const state = await authenticated(page, { profile: { notes: { 3: 'My existing note' } } });
  await page.goto('/settings');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON', exact: true }).click();
  const file = await download;
  await page.locator('input[type=file]').setInputFiles((await file.path())!);
  await expect(page.locator('.toast')).toContainText('Progress merged');
  expect(state.profile.id).toBe('11111111-1111-4111-8111-111111111111');
  expect(state.profile.notes['3']).toBe('My existing note');
});

test('Seven learning stages retain a coding draft and exactly three checkpoint questions', async ({
  page,
}) => {
  await authenticated(page);
  await page.goto('/learn/3');
  await page.getByRole('button', { name: 'Implement', exact: false }).click();
  await expect(page.locator('.implementation-pad')).toContainText('Build the idea');
  await expect(page.locator('.monaco-editor')).toBeVisible();
  await page
    .locator('.lesson-outline')
    .getByRole('button', { name: /Practice/ })
    .click();
  await expect(page.locator('.assessment .question-card')).toHaveCount(3);
  await page.getByRole('button', { name: 'Review & continue', exact: false }).click();
  await expect(page.locator('.lesson-content')).toContainText('Close the lesson');
  await page.getByRole('button', { name: 'Mark as covered', exact: true }).click();
  await expect(page.locator('.lesson-content')).toContainText('Covered means');
});
