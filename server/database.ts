import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { getConfig, HttpError } from './config.js';
import { hash, randomToken } from './security.js';
import { makeProfile, profileSchema, upgradeProfileRecord } from '../src/core/progress.js';
import type { Profile } from '../src/core/progress.js';
export type Account = {
  id: string;
  name: string;
  email: string | null;
  avatar_url: string | null;
  username: string | null;
  created_at: Date | string;
};
export type GoogleIdentity = { subject: string; name: string; email?: string; picture?: string };
let pool: pg.Pool | undefined;
export function database() {
  if (!pool) {
    pool = new pg.Pool({
      connectionString: getConfig().databaseUrl,
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 5000,
      allowExitOnIdle: true,
    });
    pool.on('error', () => {});
  }
  return pool;
}
export async function closeDatabase() {
  await pool?.end();
  pool = undefined;
}
export async function rateLimit(identity: string, limit: number, seconds = 60) {
  const bucket = Math.floor(Date.now() / 1000 / seconds);
  const result = await database().query(
    'INSERT INTO dsa_rate_limits(key_hash,bucket,count,expires_at) VALUES($1,$2,1,to_timestamp($3)) ON CONFLICT(key_hash,bucket) DO UPDATE SET count=dsa_rate_limits.count+1 RETURNING count',
    [hash(identity), bucket, (bucket + 2) * seconds],
  );
  if (result.rows[0].count > limit)
    throw new HttpError(429, 'Too many requests. Wait a little and try again.');
}
export async function consumeOAuthState(state: string) {
  const result = await database().query(
    "INSERT INTO dsa_oauth_used(state_hash,expires_at) VALUES($1,now()+interval '10 minutes') ON CONFLICT DO NOTHING RETURNING state_hash",
    [hash(state)],
  );
  if (!result.rowCount)
    throw new HttpError(400, 'This sign-in link was already used. Start again.');
}
export async function createGoogleSession(
  identity: GoogleIdentity,
  remember: boolean,
  userAgent: string,
) {
  const client = await database().connect();
  try {
    await client.query('BEGIN');
    const account = await client.query<Account>(
      "INSERT INTO dsa_accounts(id,provider,provider_subject,name,email,avatar_url) VALUES($1,'google',$2,$3,$4,$5) ON CONFLICT(provider,provider_subject) DO UPDATE SET avatar_url=EXCLUDED.avatar_url,email=EXCLUDED.email,updated_at=now() RETURNING id,name,email,avatar_url,username,created_at",
      [
        randomUUID(),
        identity.subject,
        identity.name.slice(0, 40) || 'Learner',
        identity.email ?? null,
        identity.picture ?? null,
      ],
    );
    const user = account.rows[0];
    const profile = { ...makeProfile(user.name), id: user.id };
    await client.query(
      'INSERT INTO dsa_learner_state(account_id,profile) VALUES($1,$2) ON CONFLICT(account_id) DO NOTHING',
      [user.id, JSON.stringify(profile)],
    );
    const token = randomToken();
    const seconds = remember ? 30 * 86400 : 12 * 3600;
    await client.query(
      "INSERT INTO dsa_sessions(token_hash,account_id,expires_at,user_agent) VALUES($1,$2,now()+($3 * interval '1 second'),$4)",
      [hash(token), user.id, seconds, userAgent.slice(0, 200)],
    );
    await client.query('COMMIT');
    return { user, token, seconds };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
export async function findSession(token: string) {
  if (!/^[\w-]{43}$/.test(token)) return null;
  const result = await database().query<
    Account & { token_hash: string; expires_at: Date; session_created_at: Date }
  >(
    `SELECT a.id,a.name,a.email,a.avatar_url,a.username,a.created_at,s.token_hash,s.expires_at,s.created_at as session_created_at FROM dsa_sessions s JOIN dsa_accounts a ON a.id=s.account_id WHERE s.token_hash=$1 AND s.expires_at>now()`,
    [hash(token)],
  );
  return result.rows[0] ?? null;
}
export async function readState(id: string) {
  const result = await database().query<{ profile: Profile; version: number; updated_at: Date }>(
    'SELECT profile,version,updated_at FROM dsa_learner_state WHERE account_id=$1',
    [id],
  );
  if (!result.rowCount) throw new HttpError(404, 'Learning record not found.');
  return {
    ...result.rows[0],
    profile: profileSchema.parse(upgradeProfileRecord(result.rows[0].profile)),
  };
}
export async function writeState(id: string, profile: Profile, version: number) {
  const result = await database().query(
    'UPDATE dsa_learner_state SET profile=$2,version=version+1,updated_at=now() WHERE account_id=$1 AND version=$3 RETURNING version,updated_at',
    [id, JSON.stringify({ ...profile, id }), version],
  );
  if (!result.rowCount)
    throw new HttpError(
      409,
      'Your progress changed in another tab. Export your current work before reloading to load the latest saved version.',
    );
  return result.rows[0] as { version: number; updated_at: Date };
}
