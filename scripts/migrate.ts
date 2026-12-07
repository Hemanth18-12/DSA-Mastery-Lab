import { readFile } from 'node:fs/promises';
import pg from 'pg';
if (!process.env.DATABASE_URL)
  throw new Error('Set DATABASE_URL in .env before running migrations.');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(482951)');
  await client.query(
    await readFile(new URL('../migrations/001_google_accounts.sql', import.meta.url), 'utf8'),
  );
  await client.query('COMMIT');
  console.log('Google account migration applied. Existing records preserved.');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.end();
}
