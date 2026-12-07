import { mkdir, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in .env first.');
const url = new URL(process.env.DATABASE_URL);
if (!['postgres:', 'postgresql:'].includes(url.protocol))
  throw new Error('Use a PostgreSQL connection URI.');
process.umask(0o077);
await mkdir('backups', { recursive: true, mode: 0o700 });
const name = `backups/dsa-${new Date().toISOString().replace(/[:.]/g, '-')}.dump`;
// libpq does not expand a URI stored in PGDATABASE. Pass its components privately.
const env = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  LANG: process.env.LANG,
  PGHOST: url.hostname.replace(/^\[|\]$/g, ''),
  PGPORT: url.port || '5432',
  PGUSER: decodeURIComponent(url.username),
  PGPASSWORD: decodeURIComponent(url.password),
  PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
};
const options = {
  sslmode: 'PGSSLMODE',
  sslrootcert: 'PGSSLROOTCERT',
  sslcert: 'PGSSLCERT',
  sslkey: 'PGSSLKEY',
  sslpassword: 'PGSSLPASSWORD',
  channel_binding: 'PGCHANNELBINDING',
  connect_timeout: 'PGCONNECT_TIMEOUT',
  application_name: 'PGAPPNAME',
  options: 'PGOPTIONS',
  target_session_attrs: 'PGTARGETSESSIONATTRS',
};
for (const [key, value] of url.searchParams) if (options[key]) env[options[key]] = value;
const child = spawn('pg_dump', ['--format=custom', '--file', name], {
  env,
  stdio: ['ignore', 'ignore', 'pipe'],
});
child.stderr.resume();
child.on('error', () => {
  console.error(
    'Backup could not start. Install pg_dump and check the configuration in a trusted environment.',
  );
  process.exitCode = 1;
});
child.on('close', async (code) => {
  if (code === 0) console.log(`Private backup saved to ${name}`);
  else {
    await rm(name, { force: true });
    console.error(
      'Backup failed. Check the PostgreSQL client version, connectivity, and database permissions in a trusted environment.',
    );
    process.exitCode = 1;
  }
});
