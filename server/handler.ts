import type { IncomingMessage, ServerResponse } from 'node:http';
import { isDeepStrictEqual } from 'node:util';
import { z } from 'zod';
import { configuration, getConfig, HttpError } from './config.js';
import {
  assertSameOrigin,
  cookieName,
  hash,
  headers,
  jsonBody,
  readCookies,
  seal,
  setCookie,
  unseal,
} from './security.js';
import { beginGoogle, finishGoogle, validateFlow } from './google.js';
import {
  consumeOAuthState,
  createGoogleSession,
  database,
  findSession,
  rateLimit,
  readState,
  writeState,
} from './database.js';
import { makeProfile, profileSchema } from '../src/core/progress.js';
import type { Profile } from '../src/core/progress.js';
const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/);
const reserved = new Set([
  'admin',
  'administrator',
  'support',
  'api',
  'settings',
  'google',
  'hemanth',
  'system',
  'root',
  'dashboard',
]);
const send = (res: ServerResponse, status: number, value: unknown) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(value));
};
const redirect = (res: ServerResponse, path: string) => {
  res.statusCode = 303;
  res.setHeader('Location', path);
  res.end();
};
export function canonicalProfile(profile: Profile): Profile {
  const attempts = profile.attempts.map((a) => ({
    ...a,
    id: a.id ?? hash(JSON.stringify([a.day, a.date, a.code, a.answers])),
  }));
  if (new Set(attempts.map((a) => a.id)).size !== attempts.length)
    throw new HttpError(
      400,
      'An attempt ID was repeated. Each intentional retake needs its own ID.',
    );
  return { ...profile, attempts };
}
export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
) {
  headers(res);
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  try {
    if (path === '/api/auth/session' && req.method === 'GET') {
      const status = configuration();
      if (!status.configured)
        return send(res, 200, { user: null, configured: false, missing: status.missing });
      const token = readCookies(req)[cookieName('session', status.config)] ?? '';
      const session = await findSession(token);
      if (!session) {
        if (token) setCookie(res, status.config, 'session', '', 0);
        return send(res, 200, { user: null, configured: true, expired: Boolean(token) });
      }
      return send(res, 200, {
        configured: true,
        user: {
          id: session.id,
          name: session.name,
          email: session.email,
          avatarUrl: session.avatar_url,
          username: session.username,
          createdAt: session.created_at,
        },
        expiresAt: session.expires_at,
      });
    }
    const config = getConfig();
    if (path === '/api/auth/google' && req.method === 'GET') {
      const url = new URL(req.url!, config.origin);
      if (String(req.headers.host ?? '').toLowerCase() !== new URL(config.origin).host) {
        return redirect(res, config.origin + '/api/auth/google' + url.search);
      }
      const ip = String(
        req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? 'unknown',
      ).split(',')[0];
      await rateLimit(`oauth:${ip}`, 20);
      const { flow, url: googleURL } = beginGoogle(
        url.searchParams.get('remember') === '1',
        url.searchParams.get('returnTo'),
      );
      setCookie(res, config, 'flow', seal(flow, config.sessionSecret), 600);
      return redirect(res, googleURL);
    }
    if (path === '/api/auth/callback' && req.method === 'GET') {
      const url = new URL(req.url!, config.origin);
      try {
        const raw = readCookies(req)[cookieName('flow', config)];
        if (!raw) throw new HttpError(400, 'Sign-in session expired.');
        const flow = validateFlow(unseal(raw, config.sessionSecret), url.searchParams.get('state'));
        setCookie(res, config, 'flow', '', 0);
        await consumeOAuthState(flow.state);
        if (url.searchParams.get('error')) return redirect(res, '/signin?error=cancelled');
        const code = url.searchParams.get('code');
        if (!code || code.length > 4096) throw new HttpError(400, 'Missing authorization code.');
        const identity = await finishGoogle(code, flow);
        const session = await createGoogleSession(
          identity,
          flow.remember,
          String(req.headers['user-agent'] ?? ''),
        );
        setCookie(
          res,
          config,
          'session',
          session.token,
          flow.remember ? session.seconds : undefined,
        );
        return redirect(res, `/auth/complete?returnTo=${encodeURIComponent(flow.returnTo)}`);
      } catch {
        setCookie(res, config, 'flow', '', 0);
        return redirect(res, '/signin?error=failed');
      }
    }
    const token = readCookies(req)[cookieName('session', config)] ?? '';
    const session = await findSession(token);
    if (!session) {
      setCookie(res, config, 'session', '', 0);
      throw new HttpError(401, 'Your session expired. Sign in with Google again.');
    }
    if (!['GET', 'HEAD'].includes(req.method ?? '')) assertSameOrigin(req, config);
    await rateLimit(`account:${session.id}`, 180);
    if (path === '/api/auth/logout' && req.method === 'POST') {
      await database().query('DELETE FROM dsa_sessions WHERE token_hash=$1', [hash(token)]);
      setCookie(res, config, 'session', '', 0);
      return send(res, 200, { ok: true });
    }
    if (path === '/api/auth/logout-all' && req.method === 'POST') {
      await database().query('DELETE FROM dsa_sessions WHERE account_id=$1', [session.id]);
      setCookie(res, config, 'session', '', 0);
      return send(res, 200, { ok: true });
    }
    if (path === '/api/auth/sessions' && req.method === 'GET') {
      const rows = await database().query(
        'SELECT token_hash as id,created_at,expires_at,user_agent FROM dsa_sessions WHERE account_id=$1 AND expires_at>now() ORDER BY created_at DESC',
        [session.id],
      );
      return send(res, 200, {
        sessions: rows.rows.map((s) => ({ ...s, current: s.id === hash(token) })),
      });
    }
    if (path.startsWith('/api/auth/sessions/') && req.method === 'DELETE') {
      const id = path.split('/').at(-1);
      if (!id || !/^[a-f0-9]{64}$/.test(id)) throw new HttpError(400, 'Invalid session.');
      await database().query('DELETE FROM dsa_sessions WHERE account_id=$1 AND token_hash=$2', [
        session.id,
        id,
      ]);
      return send(res, 200, { ok: true });
    }
    if (path === '/api/progress' && req.method === 'GET')
      return send(res, 200, await readState(session.id));
    if (path === '/api/progress' && req.method === 'PUT') {
      const body = z
        .object({ profile: profileSchema, version: z.number().int().positive() })
        .parse(await jsonBody(req));
      if (body.profile.id !== session.id)
        throw new HttpError(403, 'You can only save your own progress.');
      const profile = canonicalProfile(body.profile);
      const current = await readState(session.id);
      if (current.version !== body.version)
        throw new HttpError(
          409,
          'This record changed in another tab. Export your current work, then reload.',
        );
      const original = canonicalProfile(profileSchema.parse(current.profile));
      for (const attempt of original.attempts) {
        const next = profile.attempts.find((a) => a.id === attempt.id);
        if (!next || !isDeepStrictEqual(next, attempt))
          throw new HttpError(
            409,
            'Original assessment attempts are preserved. Use a new attempt for a retake.',
          );
      }
      return send(res, 200, await writeState(session.id, profile, body.version));
    }
    if (path === '/api/account/username' && req.method === 'GET') {
      const name = username.parse(new URL(req.url!, config.origin).searchParams.get('value'));
      const used = await database().query(
        'SELECT id FROM dsa_accounts WHERE lower(username)=$1 AND id<>$2',
        [name, session.id],
      );
      return send(res, 200, { available: !reserved.has(name) && !used.rowCount, username: name });
    }
    if (path === '/api/account' && req.method === 'PATCH') {
      const body = z.object({ username: username.nullable() }).parse(await jsonBody(req));
      if (body.username && reserved.has(body.username))
        throw new HttpError(409, 'Choose a different username.');
      try {
        await database().query('UPDATE dsa_accounts SET username=$2,updated_at=now() WHERE id=$1', [
          session.id,
          body.username,
        ]);
      } catch (error) {
        if ((error as { code?: string }).code === '23505')
          throw new HttpError(409, 'That username is already taken.');
        throw error;
      }
      return send(res, 200, { ok: true, username: body.username });
    }
    if (path === '/api/account/reset' && req.method === 'POST') {
      const body = z.object({ confirm: z.literal('RESET') }).parse(await jsonBody(req));
      void body;
      const current = await readState(session.id);
      const p = current.profile;
      const fresh = {
        ...makeProfile(p.name),
        id: session.id,
        onboardingComplete: true,
        language: p.language,
        simple: p.simple,
        startTime: p.startTime,
        theme: p.theme,
        experience: p.experience,
        goals: p.goals,
        dailyMinutes: p.dailyMinutes,
        timeZone: p.timeZone,
        focus: p.focus,
        reminders: p.reminders,
      };
      const result = await writeState(session.id, fresh, current.version);
      return send(res, 200, { profile: fresh, ...result });
    }
    if (path === '/api/account' && req.method === 'DELETE') {
      z.object({ confirm: z.literal('DELETE') }).parse(await jsonBody(req));
      await rateLimit(`delete:${session.id}`, 3, 3600);
      if (Date.now() - new Date(session.session_created_at).getTime() > 10 * 60000)
        throw new HttpError(403, 'For account deletion, sign in with Google again first.');
      await database().query('DELETE FROM dsa_accounts WHERE id=$1', [session.id]);
      setCookie(res, config, 'session', '', 0);
      return send(res, 200, { ok: true });
    }
    throw new HttpError(404, 'This endpoint does not exist.');
  } catch (error) {
    if (error instanceof z.ZodError)
      return send(res, 400, { error: 'Some data is invalid. Check the fields and try again.' });
    if (error instanceof HttpError) return send(res, error.status, { error: error.message });
    return send(res, 503, {
      error:
        'The service is temporarily unavailable. Your unsaved work is still open. Try again shortly.',
    });
  }
}
