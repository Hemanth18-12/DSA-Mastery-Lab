import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { beginGoogle, validateFlow, validateGoogleClaims } from '../../server/google';
import { configuration, safeReturnTo } from '../../server/config';
import { challenge, sameSecret, seal, unseal } from '../../server/security';
process.env.APP_URL = 'http://localhost:5173';
process.env.GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
process.env.GOOGLE_CLIENT_SECRET = 'test-placeholder';
process.env.SESSION_SECRET = randomBytes(32).toString('base64url');
process.env.DATABASE_URL = 'postgresql://unused';
test('Google authorization uses state, nonce, PKCE, and only identity scopes', () => {
  const { flow, url } = beginGoogle(true, '/learn/12');
  const u = new URL(url);
  assert.equal(u.hostname, 'accounts.google.com');
  assert.equal(u.searchParams.get('scope'), 'openid profile email');
  assert.equal(u.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(u.searchParams.get('code_challenge'), challenge(flow.verifier));
  assert.equal(u.searchParams.get('state'), flow.state);
  assert.equal(u.searchParams.get('nonce'), flow.nonce);
  assert.equal(u.searchParams.get('redirect_uri'), 'http://localhost:5173/api/auth/callback');
  assert.equal(flow.returnTo, '/learn/12');
  assert.ok(!u.searchParams.has('client_secret'));
});
test('Encrypted flow cookies reject tampering and contain no plaintext verifier', () => {
  const { flow } = beginGoogle(false, '/dashboard');
  const sealed = seal(flow, process.env.SESSION_SECRET!);
  assert.ok(!sealed.includes(flow.verifier));
  assert.deepEqual(unseal(sealed, process.env.SESSION_SECRET!), flow);
  const bytes = Buffer.from(sealed, 'base64url');
  bytes[28] ^= 1;
  assert.throws(() => unseal(bytes.toString('base64url'), process.env.SESSION_SECRET!));
  assert.throws(() => unseal(sealed, 'another-session-key-at-least-32-chars'));
});
test('State and expiry are bound to the initiating browser flow', () => {
  const { flow } = beginGoogle(false, '/dashboard');
  assert.deepEqual(validateFlow(flow, flow.state), flow);
  assert.throws(() => validateFlow(flow, 'other-state'));
  assert.throws(() => validateFlow({ ...flow, expires: Date.now() - 1 }, flow.state));
  assert.throws(() => validateFlow(null, flow.state));
});
test('Verified-token claims still require issuer, audience, expiry, nonce, and stable subject', () => {
  const good = {
    sub: 'stable-subject',
    aud: process.env.GOOGLE_CLIENT_ID!,
    iss: 'https://accounts.google.com',
    exp: Math.floor(Date.now() / 1000) + 300,
    nonce: 'the-nonce',
  };
  assert.doesNotThrow(() => validateGoogleClaims(good, 'the-nonce', good.aud));
  for (const change of [
    { iss: 'https://evil.example' },
    { aud: 'other-client' },
    { nonce: 'replayed' },
    { exp: 1 },
    { sub: '' },
    { azp: 'other-client' },
  ])
    assert.throws(() => validateGoogleClaims({ ...good, ...change }, 'the-nonce', good.aud));
});
test('Return paths cannot redirect to another origin or an authentication loop', () => {
  for (const path of [
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/api/auth/logout',
    '/signin',
    '/auth/complete',
    '/\nmalformed',
  ])
    assert.equal(safeReturnTo(path, 'https://lab.example'), '/dashboard');
  assert.equal(safeReturnTo('/learn/3?mode=focus', 'https://lab.example'), '/learn/3?mode=focus');
});
test('Missing credentials are configuration errors, never a simulated successful login', () => {
  const original = process.env.GOOGLE_CLIENT_SECRET;
  delete process.env.GOOGLE_CLIENT_SECRET;
  assert.equal(configuration().configured, false);
  assert.throws(() => beginGoogle(false, '/dashboard'));
  process.env.GOOGLE_CLIENT_SECRET = original;
  assert.ok(sameSecret('abc', 'abc'));
  assert.ok(!sameSecret('abc', 'abcd'));
});

test('Production session cookies use host binding, HttpOnly, Secure, and SameSite', async () => {
  const { setCookie } = await import('../../server/security');
  const response = new (await import('node:http')).ServerResponse({
    method: 'GET',
  } as import('node:http').IncomingMessage);
  const config = {
    origin: 'https://lab.example',
    clientId: 'test',
    clientSecret: 'test',
    sessionSecret: 'test',
    databaseUrl: 'test',
    secure: true,
  };
  setCookie(response, config, 'session', 'opaque-random-token', 3600);
  const cookie = (response.getHeader('Set-Cookie') as string[])[0];
  for (const part of [
    '__Host-dsa_session=',
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
    'Max-Age=3600',
  ])
    assert.ok(cookie.includes(part));
  assert.ok(!cookie.includes('Domain='));
});
