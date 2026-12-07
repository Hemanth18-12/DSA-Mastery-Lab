import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Config } from './config.js';
import { HttpError } from './config.js';
export const randomToken = () => randomBytes(32).toString('base64url');
export const hash = (value: string) => createHash('sha256').update(value).digest('hex');
export const challenge = (verifier: string) =>
  createHash('sha256').update(verifier).digest('base64url');
export function sameSecret(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function seal(value: unknown, secret: string) {
  const iv = randomBytes(12),
    key = createHash('sha256').update(secret).digest();
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
}
export function unseal(value: string, secret: string): unknown {
  const bytes = Buffer.from(value, 'base64url');
  if (bytes.length < 29) throw new Error('Invalid flow');
  const decipher = createDecipheriv(
    'aes-256-gcm',
    createHash('sha256').update(secret).digest(),
    bytes.subarray(0, 12),
  );
  decipher.setAuthTag(bytes.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8'),
  );
}
export function cookieName(kind: 'session' | 'flow', config: Config) {
  return `${config.secure ? '__Host-' : ''}dsa_${kind}`;
}
export function readCookies(req: IncomingMessage) {
  const result: Record<string, string> = {};
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const at = part.indexOf('=');
    if (at > 0) result[part.slice(0, at).trim()] = part.slice(at + 1).trim();
  }
  return result;
}
export function setCookie(
  res: ServerResponse,
  config: Config,
  kind: 'session' | 'flow',
  value: string,
  maxAge?: number,
) {
  const existing = res.getHeader('Set-Cookie');
  const cookies = existing
    ? Array.isArray(existing)
      ? existing.map(String)
      : [String(existing)]
    : [];
  cookies.push(
    `${cookieName(kind, config)}=${value}; Path=/; HttpOnly; SameSite=Lax${config.secure ? '; Secure' : ''}${maxAge !== undefined ? `; Max-Age=${maxAge}` : ''}`,
  );
  res.setHeader('Set-Cookie', cookies);
}
export function assertSameOrigin(req: IncomingMessage, config: Config) {
  if (req.headers.origin !== config.origin || req.headers['x-dsa-request'] !== '1')
    throw new HttpError(403, 'This request did not come from your learning website.');
}
export function headers(res: ServerResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
}
export async function jsonBody(req: IncomingMessage & { body?: unknown }) {
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json'))
    throw new HttpError(415, 'Send JSON data.');
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body) > 4_000_000)
        throw new HttpError(413, 'The learning record is too large.');
      try {
        return JSON.parse(req.body);
      } catch {
        throw new HttpError(400, 'Invalid JSON data.');
      }
    }
    if (Buffer.byteLength(JSON.stringify(req.body)) > 4_000_000)
      throw new HttpError(413, 'The learning record is too large.');
    return req.body;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk);
    if (size > 4_000_000) throw new HttpError(413, 'The learning record is too large.');
    chunks.push(Buffer.from(chunk));
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'Invalid JSON data.');
  }
}
