import { OAuth2Client } from 'google-auth-library';
import { getConfig, HttpError, safeReturnTo } from './config.js';
import { challenge, randomToken, sameSecret } from './security.js';
import type { GoogleIdentity } from './database.js';
export type OAuthFlow = {
  state: string;
  nonce: string;
  verifier: string;
  expires: number;
  remember: boolean;
  returnTo: string;
};
export function validateGoogleClaims(
  payload:
    | { sub?: string; aud?: string; iss?: string; exp?: number; nonce?: string; azp?: string }
    | undefined,
  nonce: string,
  clientId: string,
) {
  if (
    !payload?.sub ||
    payload.sub.length > 255 ||
    payload.aud !== clientId ||
    !payload.exp ||
    !Number.isFinite(payload.exp) ||
    payload.exp * 1000 <= Date.now() ||
    !['https://accounts.google.com', 'accounts.google.com'].includes(payload.iss ?? '') ||
    (payload.azp !== undefined && payload.azp !== clientId) ||
    !sameSecret(payload.nonce ?? '', nonce)
  )
    throw new HttpError(401, 'Google identity verification failed.');
}
export function beginGoogle(remember: boolean, returnTo: unknown) {
  const config = getConfig();
  const flow: OAuthFlow = {
    state: randomToken(),
    nonce: randomToken(),
    verifier: randomToken(),
    expires: Date.now() + 600000,
    remember,
    returnTo: safeReturnTo(returnTo, config.origin),
  };
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: `${config.origin}/api/auth/callback`,
    response_type: 'code',
    scope: 'openid profile email',
    state: flow.state,
    nonce: flow.nonce,
    code_challenge: challenge(flow.verifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString();
  return { flow, url: url.toString() };
}
export function validateFlow(raw: unknown, state: string | null): OAuthFlow {
  if (!raw || typeof raw !== 'object')
    throw new HttpError(400, 'Your sign-in link expired. Start again.');
  const flow = raw as OAuthFlow;
  if (
    typeof flow.state !== 'string' ||
    typeof flow.nonce !== 'string' ||
    typeof flow.verifier !== 'string' ||
    typeof flow.expires !== 'number' ||
    !Number.isFinite(flow.expires) ||
    flow.expires < Date.now() ||
    flow.expires > Date.now() + 600000 ||
    typeof flow.remember !== 'boolean' ||
    typeof flow.returnTo !== 'string' ||
    !state ||
    !sameSecret(flow.state, state)
  )
    throw new HttpError(400, 'Your sign-in link expired or could not be verified. Start again.');
  return flow;
}
export async function finishGoogle(code: string, flow: OAuthFlow): Promise<GoogleIdentity> {
  const config = getConfig();
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: `${config.origin}/api/auth/callback`,
      grant_type: 'authorization_code',
      code_verifier: flow.verifier,
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok)
    throw new HttpError(400, 'Google could not complete this sign-in. Please start again.');
  const tokens = (await response.json()) as { id_token?: string };
  if (!tokens.id_token) throw new HttpError(400, 'Google did not return a verified identity.');
  const ticket = await new OAuth2Client(config.clientId).verifyIdToken({
    idToken: tokens.id_token,
    audience: config.clientId,
  });
  const payload = ticket.getPayload();
  validateGoogleClaims(payload, flow.nonce, config.clientId);
  if (!payload) throw new HttpError(401, 'Google identity verification failed.');
  return {
    subject: payload.sub,
    name: payload.name ?? 'Learner',
    email: payload.email_verified ? payload.email : undefined,
    picture: payload.picture?.startsWith('https://') ? payload.picture : undefined,
  };
}
