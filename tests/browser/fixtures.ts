// Browser-only API doubles. These never ship with the website or bypass real server guards.
import type { Page } from '@playwright/test';
import { makeProfile } from '../../src/core/progress';
import type { Profile } from '../../src/core/progress';
export async function authenticated(
  page: Page,
  options: { onboard?: boolean; profile?: Partial<Profile> } = {},
) {
  let signedIn = true;
  let version = 1;
  let profile: Profile = {
    ...makeProfile('Hemanth'),
    id: '11111111-1111-4111-8111-111111111111',
    onboardingComplete: options.onboard ?? true,
    theme: 'dark',
    ...options.profile,
  };
  let user = {
    id: profile.id,
    name: profile.name,
    email: 'learner@example.test',
    avatarUrl: null,
    username: null as string | null,
    createdAt: '2026-12-01T00:00:00.000Z',
  };
  let conflict = false;
  let expiresNext = false;
  await page.route('**/api/**', async (route) => {
    const request = route.request(),
      path = new URL(request.url()).pathname;
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (path === '/api/auth/session')
      return json({ configured: true, user: signedIn ? user : null });
    if (!signedIn) return json({ error: 'Session expired.' }, 401);
    if (path === '/api/progress') {
      if (request.method() === 'GET') return json({ profile, version });
      if (expiresNext) {
        expiresNext = false;
        signedIn = false;
        return json({ error: 'Your session expired.' }, 401);
      }
      if (conflict)
        return json(
          { error: 'Your progress changed in another tab. Export your work before reloading.' },
          409,
        );
      const body = request.postDataJSON();
      if (body.version !== version) return json({ error: 'Stale version.' }, 409);
      profile = body.profile;
      version++;
      return json({ version, updated_at: new Date().toISOString() });
    }
    if (path === '/api/auth/sessions')
      return json({
        sessions: [
          {
            id: 'a'.repeat(64),
            created_at: user.createdAt,
            expires_at: '2027-01-01T00:00:00Z',
            current: true,
            user_agent: 'Browser test',
          },
        ],
      });
    if (path === '/api/auth/logout' || path === '/api/auth/logout-all') {
      signedIn = false;
      return json({ ok: true });
    }
    if (path === '/api/account/username') return json({ available: true });
    if (path === '/api/account' && request.method() === 'PATCH') {
      user = { ...user, username: request.postDataJSON().username };
      return json({ ok: true });
    }
    if (path === '/api/account' && request.method() === 'DELETE') {
      signedIn = false;
      return json({ ok: true });
    }
    return json({ ok: true });
  });
  return {
    get profile() {
      return profile;
    },
    get version() {
      return version;
    },
    conflict: () => {
      conflict = true;
    },
    expire: () => {
      expiresNext = true;
    },
    switchAccount: () => {
      profile = {
        ...makeProfile('Second learner'),
        id: '22222222-2222-4222-8222-222222222222',
        onboardingComplete: true,
        theme: 'dark',
      };
      user = { ...user, id: profile.id, name: profile.name };
      signedIn = true;
      version = 1;
    },
  };
}
