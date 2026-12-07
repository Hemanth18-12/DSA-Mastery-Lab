export const requiredEnvironment = [
  'APP_URL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'SESSION_SECRET',
  'DATABASE_URL',
] as const;
export type Config = {
  origin: string;
  clientId: string;
  clientSecret: string;
  sessionSecret: string;
  databaseUrl: string;
  secure: boolean;
};
export function configuration() {
  const missing = requiredEnvironment.filter((key) => !process.env[key]?.trim());
  if (missing.length) return { configured: false as const, missing: [...missing] as string[] };
  try {
    const url = new URL(process.env.APP_URL!);
    if (
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash ||
      !['https:', 'http:'].includes(url.protocol) ||
      (url.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) ||
      (process.env.VERCEL === '1' && url.protocol !== 'https:') ||
      process.env.SESSION_SECRET!.length < 32
    )
      throw new Error('Invalid');
    return {
      configured: true as const,
      missing: [],
      config: {
        origin: url.origin,
        clientId: process.env.GOOGLE_CLIENT_ID!.trim(),
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        sessionSecret: process.env.SESSION_SECRET!,
        databaseUrl: process.env.DATABASE_URL!,
        secure: url.protocol === 'https:',
      },
    };
  } catch {
    return {
      configured: false as const,
      missing: ['Valid APP_URL and a SESSION_SECRET of at least 32 characters'],
    };
  }
}
export function getConfig(): Config {
  const state = configuration();
  if (!state.configured)
    throw new HttpError(
      503,
      'Sign-in needs configuration. Ask the site owner to follow GOOGLE_SETUP.md.',
    );
  return state.config;
}
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function safeReturnTo(value: unknown, origin: string): string {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    [...value].some((character) => character.charCodeAt(0) < 32 || character === '\\')
  )
    return '/dashboard';
  try {
    const url = new URL(value, origin);
    if (
      url.origin !== origin ||
      url.pathname.startsWith('/api/') ||
      ['/signin', '/auth/complete', '/session-expired'].includes(url.pathname)
    )
      return '/dashboard';
    return url.pathname + url.search + url.hash;
  } catch {
    return '/dashboard';
  }
}
