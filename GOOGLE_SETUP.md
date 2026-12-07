# Google sign-in setup

DSA Mastery Lab uses **Google sign-in only**. No local passwords, email OTP, password-reset database, or other social provider is implemented. The first Google sign-in creates an account automatically; returning sign-ins use Google’s stable subject identifier to find the same account.

The welcome page and public lesson preview work without credentials. Private learning records require the server API, PostgreSQL, and a configured Google OAuth client. A disabled sign-in button explains missing configuration. There is no demo login or production authentication bypass.

## 1. Create a Google web OAuth client

In [Google Cloud Console](https://console.cloud.google.com/), choose a project and configure Google Auth Platform (branding, audience, and clients). Create an **OAuth client ID → Web application**.

For local development, register this exact authorized redirect URI:

```text
http://localhost:5173/api/auth/callback
```

For production, also register the actual Vercel/custom-domain callback, for example:

```text
https://YOUR-PROJECT.vercel.app/api/auth/callback
```

Replace the example domain with your real domain. Callback URLs are exact: scheme, hostname, port, path, and trailing slash must match. A wildcard preview URL will not work. Use a stable staging domain with its own registered callback for preview authentication.

If Google asks for an authorized JavaScript origin, use the same origin (`http://localhost:5173` or your HTTPS website origin). This implementation uses a server redirect flow, rather than a client-side Google widget.

Set the consent screen’s application name to **DSA Mastery Lab**. The site provides `/privacy` and `/terms` pages you can link from the consent screen. If the Google app is still in Testing, add the Google accounts allowed to test it. Follow Google’s console prompts before making it available to a wider audience.

Only `openid`, `profile`, and `email` scopes are requested. No Gmail, Drive, contact, or offline Google permission is requested. An email is optional account metadata, not the identity key or a separate login method.

## 2. Configure a PostgreSQL database

Use an existing PostgreSQL instance or a hosted provider compatible with Node’s `pg` client. Keep the database password on the server. Use the provider’s TLS-enabled connection URI, including its recommended certificate verification settings. For a cloud provider, use a pooled connection endpoint if it supplies one.

The runtime uses one pool per function instance, capped at three connections. Size the database and pooler for your deployment’s concurrency.

## 3. Configure environment variables

Copy `.env.example` to `.env` locally and fill it in:

| Name                   | Purpose                                                               |
| ---------------------- | --------------------------------------------------------------------- |
| `APP_URL`              | Exact website origin; local default is `http://localhost:5173`        |
| `GOOGLE_CLIENT_ID`     | Web OAuth client ID from Google                                       |
| `GOOGLE_CLIENT_SECRET` | The web OAuth client secret                                           |
| `SESSION_SECRET`       | At least 32 unpredictable characters for encrypted OAuth flow cookies |
| `DATABASE_URL`         | PostgreSQL connection URI                                             |

Generate a random `SESSION_SECRET` in your own terminal with `openssl rand -hex 32`. Put it in `.env` and Vercel’s server environment settings. Keep it stable between deployments. Rotating it invalidates in-flight Google sign-ins; existing opaque account sessions are revoked separately in the database.

**Never use `VITE_` prefixes for these values.** Never put them in source code, browser storage, public variables, screenshots, a Git commit, or a chat message. The example file contains placeholders only; `.env` and `.env.*` are ignored, except `.env.example`.

## 4. Apply the additive migration

From the project directory:

```sh
npm ci
npm run db:migrate
npm run dev
```

Open **http://localhost:5173**. Use the same origin as `APP_URL` throughout the login flow. The API canonicalizes the OAuth start origin to avoid losing its flow cookie between `localhost`, `127.0.0.1`, or a different domain.

The migration creates account, session, learner-state, consumed-OAuth-state, and rate-limit tables. It uses additive `CREATE TABLE/INDEX IF NOT EXISTS` operations and an advisory transaction lock. It does not delete browser records or reset an existing database.

Before changing a production database that already has learner records, create a backup:

```sh
npm run db:backup
```

This requires the `pg_dump` client and creates a protected, ignored `backups/` directory. Database credentials are passed to the child process through its environment, rather than printed or placed in the command’s argument list. Store backups privately and set a retention policy.

## 5. Configure Vercel

Push the project to your own GitHub repository and import it into Vercel. If this project is inside a parent repository, choose **dsa-mastery-lab** as the Root Directory.

| Vercel setting   | Value           |
| ---------------- | --------------- |
| Framework preset | Vite            |
| Node.js          | 24.x            |
| Install command  | `npm ci`        |
| Build command    | `npm run build` |
| Output directory | `dist`          |

Set all five environment variables in Vercel’s **server environment settings**. Set `APP_URL` to the final HTTPS origin, then add that exact callback to the Google client. Apply `npm run db:migrate` against the production database from a trusted local environment before opening sign-in to users. The build does not automatically mutate your database.

The repository’s `api/[...path].ts` function handles the API on Vercel; `server/` contains its implementation. `vercel.json` excludes `/api/` from the SPA fallback. Deploy the project source through Vercel, not only the contents of `dist/`: the API function is required for sign-in and private progress.

The source repository is https://github.com/Hemanth18-12/DSA-Mastery-Lab. You control Vercel publication; no deployment was performed by this upgrade.

## Session and account behavior

- The server exchanges the authorization code and verifies the Google ID token’s signature with Google’s maintained Node library. Additional checks require the issuer, audience, expiration, nonce, and subject to match expectations.
- OAuth state, nonce, and the PKCE verifier are held in a 10-minute encrypted, HttpOnly flow cookie. Consumed states are recorded so callbacks cannot be used twice.
- Authentication uses an opaque 256-bit random session token. The database stores only its SHA-256 hash. Google tokens and client secrets are not returned to the frontend or stored in browser localStorage.
- In production, session cookies have `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`, and a `__Host-` name. State-changing account APIs additionally require the exact configured Origin and a custom request header.
- Without “Keep me signed in”, the session cookie has browser-session lifetime and a 12-hour absolute server expiry. With it, the cookie and database session expire after 30 days. These are absolute lifetimes, not silently extended on each request.
- Sign out revokes the current session; sign out from all devices revokes every session for that account. Individual other sessions can be revoked from Settings.
- Account deletion requires the exact typed confirmation and a Google sign-in session created within the preceding ten minutes. The account’s state and sessions cascade-delete. Backups follow the operator’s retention policy.
- Personal API queries derive their account ID from the verified session. A caller-supplied account ID cannot select or overwrite another learner’s record.
- Progress uses optimistic versions to prevent one tab from silently replacing a newer saved record. On a conflict, export unsaved work and reload. Original assessment attempts are append-only, with explicit IDs for intentional retakes.

## Earlier local progress

The previous browser-local record is left untouched. Nothing is automatically assigned to a Google account. Onboarding and Settings let a learner explicitly merge their own earlier local record or import their JSON export. Reimporting the same attempt does not add it again.

Those legacy copies were not authenticated in the earlier version. Their ownership cannot be proven retroactively. Only import your own record, and manage any shared-browser copies carefully after taking a backup. New database records are isolated by Google account.

## Operation and retention

The database retains active account progress until the learner deletes it or the operator applies an announced retention policy. The API does not send learning records to a live AI provider. Retain infrastructure logs without tokens or OAuth codes.

Periodically remove expired operational records using a trusted database job:

```sql
DELETE FROM dsa_sessions WHERE expires_at < now();
DELETE FROM dsa_oauth_used WHERE expires_at < now();
DELETE FROM dsa_rate_limits WHERE expires_at < now();
```

These maintenance statements do not delete account progress. No background maintenance job is provisioned automatically.

## Verification status

Local tests exercise Google flow construction, nonce/state/expiry checks, encrypted cookies, database-backed sessions, returning identities, concurrent identity constraints, learner isolation, CSRF rejection, stale writes, duplicate attempts, cancellation, logout, and deletion. Browser tests use explicit API test doubles for authenticated screens. They do not constitute a real Google sign-in.

**Live Google authorization, consent, valid-token exchange, and the deployed Vercel callback remain unverified until you provide your own Google client, database configuration, and deployed origin.** No successful live Google login is claimed.

Primary references: [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), [server verification of Google ID tokens](https://developers.google.com/identity/sign-in/web/backend-auth), [Vercel Node.js functions](https://vercel.com/docs/functions/runtimes/node-js), and [node-postgres pooling](https://node-postgres.com/features/pooling).
