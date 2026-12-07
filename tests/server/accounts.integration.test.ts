import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { randomBytes, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import handler from '../../server/handler';
import { closeDatabase, createGoogleSession, database, rateLimit } from '../../server/database';
import { hash, seal } from '../../server/security';
import { beginGoogle } from '../../server/google';
const enabled = Boolean(process.env.TEST_DATABASE_URL);
let server: ReturnType<typeof createServer>, origin: string;
const prefix = 'integration-' + randomUUID();
let a: Awaited<ReturnType<typeof createGoogleSession>>,
  b: Awaited<ReturnType<typeof createGoogleSession>>;
const req = async (
  path: string,
  options: { token?: string; method?: string; body?: unknown; origin?: string } = {},
) =>
  fetch(origin + '/api' + path, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-DSA-Request': '1',
      Origin: options.origin ?? origin,
      ...(options.token ? { Cookie: 'dsa_session=' + options.token } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    redirect: 'manual',
  });
before(async () => {
  if (!enabled) return;
  process.env.APP_URL = 'http://127.0.0.1:5173';
  process.env.GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
  process.env.GOOGLE_CLIENT_SECRET = 'test-only-placeholder';
  process.env.SESSION_SECRET = randomBytes(32).toString('base64url');
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  await database().query(
    await readFile(new URL('../../migrations/001_google_accounts.sql', import.meta.url), 'utf8'),
  );
  server = createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as { port: number };
  origin = `http://127.0.0.1:${address.port}`;
  process.env.APP_URL = origin;
  a = await createGoogleSession(
    { subject: prefix + '-a', name: 'Learner A', email: 'same@example.test' },
    true,
    'Test browser A',
  );
  b = await createGoogleSession(
    { subject: prefix + '-b', name: 'Learner B', email: 'same@example.test' },
    false,
    'Test browser B',
  );
});
after(async () => {
  if (!enabled) return;
  await database().query('DELETE FROM dsa_accounts WHERE provider_subject LIKE $1', [prefix + '%']);
  await closeDatabase();
  await new Promise<void>((resolve) => server.close(() => resolve()));
});
const run = (name: string, fn: () => Promise<void>) => test(name, { skip: !enabled }, fn);
run('Private endpoints reject signed-out and expired sessions', async () => {
  assert.equal((await req('/progress')).status, 401);
  const expired = await createGoogleSession(
    { subject: prefix + '-expired', name: 'Expired' },
    false,
    'Test',
  );
  await database().query(
    "UPDATE dsa_sessions SET expires_at=now()-interval '1 second' WHERE token_hash=$1",
    [hash(expired.token)],
  );
  assert.equal((await req('/progress', { token: expired.token })).status, 401);
});
run(
  'A returning Google subject reuses its account; matching email does not merge different subjects',
  async () => {
    const again = await createGoogleSession(
      { subject: prefix + '-a', name: 'A again', email: 'same@example.test' },
      true,
      'Test again',
    );
    assert.equal(again.user.id, a.user.id);
    assert.notEqual(b.user.id, a.user.id);
    const count = await database().query(
      'SELECT count(*) FROM dsa_learner_state WHERE account_id=$1',
      [a.user.id],
    );
    assert.equal(Number(count.rows[0].count), 1);
  },
);
run(
  'Progress and notes are isolated by the authenticated account, never a supplied account ID',
  async () => {
    const ar = await req('/progress?accountId=' + b.user.id, { token: a.token });
    const state = await ar.json();
    assert.equal(state.profile.id, a.user.id);
    state.profile.notes['3'] = 'Only learner A can read this';
    const saved = await req('/progress', { token: a.token, method: 'PUT', body: state });
    assert.equal(saved.status, 200);
    const br = await req('/progress', { token: b.token });
    assert.equal((await br.json()).profile.notes['3'], undefined);
    const forbidden = await req('/progress', { token: b.token, method: 'PUT', body: state });
    assert.equal(forbidden.status, 403);
  },
);
run('Cross-origin writes fail CSRF checks', async () => {
  const response = await req('/auth/logout', {
    token: a.token,
    method: 'POST',
    origin: 'https://evil.example',
  });
  assert.equal(response.status, 403);
  assert.equal((await req('/progress', { token: a.token })).status, 200);
});
run('Optimistic versions prevent duplicate and stale overwrites', async () => {
  const state = await (await req('/progress', { token: a.token })).json();
  state.profile.notes['4'] = 'new note';
  assert.equal(
    (await req('/progress', { token: a.token, method: 'PUT', body: state })).status,
    200,
  );
  assert.equal(
    (await req('/progress', { token: a.token, method: 'PUT', body: state })).status,
    409,
  );
});
run('Original assessment history is append-only; duplicate attempt IDs are rejected', async () => {
  let state = await (await req('/progress', { token: a.token })).json();
  const attempt = {
    id: randomUUID(),
    day: 3,
    date: new Date().toISOString(),
    score: 20,
    marks: [20, 0, 0],
    answers: [1, null],
    passed: 0,
    total: 3,
    hinted: false,
    code: 'function solve(){}',
  };
  state.profile.attempts.push(attempt);
  assert.equal(
    (await req('/progress', { token: a.token, method: 'PUT', body: state })).status,
    200,
  );
  state = await (await req('/progress', { token: a.token })).json();
  state.profile.attempts[0].score = 100;
  assert.equal(
    (await req('/progress', { token: a.token, method: 'PUT', body: state })).status,
    409,
  );
  state = await (await req('/progress', { token: a.token })).json();
  state.profile.attempts.push({ ...state.profile.attempts[0] });
  assert.equal(
    (await req('/progress', { token: a.token, method: 'PUT', body: state })).status,
    400,
  );
});
run('Username uniqueness is enforced case-insensitively at the database', async () => {
  const value = ('test_' + randomUUID().replaceAll('-', '')).slice(0, 25);
  assert.equal(
    (await req('/account', { token: a.token, method: 'PATCH', body: { username: value } })).status,
    200,
  );
  assert.equal(
    (
      await req('/account', {
        token: b.token,
        method: 'PATCH',
        body: { username: value.toUpperCase() },
      })
    ).status,
    409,
  );
});
run(
  'OAuth start sets HttpOnly flow cookie and invalid callbacks do not create a session',
  async () => {
    const start = await req('/auth/google?returnTo=/learn/3&remember=1');
    assert.equal(start.status, 303);
    assert.ok(start.headers.get('set-cookie')?.includes('HttpOnly'));
    assert.ok(start.headers.get('set-cookie')?.includes('SameSite=Lax'));
    assert.equal(new URL(start.headers.get('location')!).hostname, 'accounts.google.com');
    const callback = await req('/auth/callback?state=wrong&code=bogus');
    assert.equal(callback.headers.get('location'), '/signin?error=failed');
    assert.ok(!callback.headers.get('set-cookie')?.includes('dsa_session='));
  },
);
run(
  'A valid cancelled callback consumes state once and returns a useful cancellation path',
  async () => {
    const { flow } = beginGoogle(false, '/dashboard');
    const cookie = seal(flow, process.env.SESSION_SECRET!);
    const url = origin + '/api/auth/callback?state=' + flow.state + '&error=access_denied';
    const first = await fetch(url, {
      headers: { Cookie: 'dsa_flow=' + cookie },
      redirect: 'manual',
    });
    assert.equal(first.headers.get('location'), '/signin?error=cancelled');
    const repeated = await fetch(url, {
      headers: { Cookie: 'dsa_flow=' + cookie },
      redirect: 'manual',
    });
    assert.equal(repeated.headers.get('location'), '/signin?error=failed');
  },
);
run(
  'Session duration policies differ and a learner cannot revoke someone else’s session',
  async () => {
    const rows = await database().query(
      'SELECT token_hash,extract(epoch FROM expires_at-created_at) as seconds FROM dsa_sessions WHERE token_hash=ANY($1)',
      [[hash(a.token), hash(b.token)]],
    );
    assert.equal(
      Math.round(Number(rows.rows.find((r) => r.token_hash === hash(a.token)).seconds)),
      30 * 86400,
    );
    assert.equal(
      Math.round(Number(rows.rows.find((r) => r.token_hash === hash(b.token)).seconds)),
      12 * 3600,
    );
    await req('/auth/sessions/' + hash(a.token), { token: b.token, method: 'DELETE' });
    assert.equal((await req('/progress', { token: a.token })).status, 200);
  },
);
run('Database-backed rate limiting rejects requests above the limit', async () => {
  const key = prefix + '-limit';
  await rateLimit(key, 2);
  await rateLimit(key, 2);
  await assert.rejects(rateLimit(key, 2), /Too many requests/);
});
run('Sign out from all devices revokes every session of that account only', async () => {
  const second = await createGoogleSession(
    { subject: prefix + '-b', name: 'B' },
    false,
    'Second browser',
  );
  assert.equal((await req('/auth/logout-all', { token: b.token, method: 'POST' })).status, 200);
  assert.equal((await req('/progress', { token: second.token })).status, 401);
  assert.equal((await req('/progress', { token: a.token })).status, 200);
});
run('Account deletion requires typed confirmation and removes its owned records', async () => {
  const d = await createGoogleSession(
    { subject: prefix + '-delete', name: 'Delete test' },
    false,
    'Test',
  );
  assert.equal(
    (await req('/account', { token: d.token, method: 'DELETE', body: { confirm: 'wrong' } }))
      .status,
    400,
  );
  assert.equal(
    (await req('/account', { token: d.token, method: 'DELETE', body: { confirm: 'DELETE' } }))
      .status,
    200,
  );
  assert.equal((await req('/progress', { token: d.token })).status, 401);
  const state = await database().query(
    'SELECT account_id FROM dsa_learner_state WHERE account_id=$1',
    [d.user.id],
  );
  assert.equal(state.rowCount, 0);
});

run('Concurrent first sign-ins create one account and one learner record', async () => {
  const subject = prefix + '-concurrent';
  const results = await Promise.all(
    Array.from({ length: 3 }, () =>
      createGoogleSession({ subject, name: 'Concurrent' }, false, 'Test'),
    ),
  );
  assert.equal(new Set(results.map((r) => r.user.id)).size, 1);
  const row = await database().query('SELECT count(*) FROM dsa_learner_state WHERE account_id=$1', [
    results[0].user.id,
  ]);
  assert.equal(Number(row.rows[0].count), 1);
});
run('Concurrent username selection has exactly one successful owner', async () => {
  const c = await createGoogleSession(
    { subject: prefix + '-username-race', name: 'C' },
    false,
    'Test',
  );
  const name = ('race_' + randomUUID().replaceAll('-', '')).slice(0, 25);
  const responses = await Promise.all([
    req('/account', { token: a.token, method: 'PATCH', body: { username: name } }),
    req('/account', { token: c.token, method: 'PATCH', body: { username: name } }),
  ]);
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
});

run(
  'Earlier six-stage server records upgrade without losing notes or lesson position',
  async () => {
    const legacy = await createGoogleSession(
      { subject: prefix + '-legacy-state', name: 'Earlier learner' },
      false,
      'Test',
    );
    const row = await database().query(
      'SELECT profile FROM dsa_learner_state WHERE account_id=$1',
      [legacy.user.id],
    );
    const profile = row.rows[0].profile;
    delete profile.lessonFormat;
    profile.lessonStep = { '3': 5 };
    profile.notes = { '3': 'Keep this earlier note' };
    await database().query('UPDATE dsa_learner_state SET profile=$2 WHERE account_id=$1', [
      legacy.user.id,
      JSON.stringify(profile),
    ]);
    const state = await (await req('/progress', { token: legacy.token })).json();
    assert.equal(state.profile.lessonFormat, 2);
    assert.equal(state.profile.lessonStep['3'], 6);
    assert.equal(state.profile.notes['3'], 'Keep this earlier note');
    assert.equal(
      (await req('/progress', { token: legacy.token, method: 'PUT', body: state })).status,
      200,
    );
  },
);
