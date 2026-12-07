-- Additive schema. Does not delete or modify existing browser-local learning data.
CREATE TABLE IF NOT EXISTS dsa_accounts (
  id uuid PRIMARY KEY,
  provider text NOT NULL DEFAULT 'google' CHECK (provider = 'google'),
  provider_subject text NOT NULL,
  name text NOT NULL,
  email text,
  avatar_url text,
  username text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_subject),
  CHECK (username IS NULL OR username ~ '^[a-z0-9_]{3,30}$')
);
CREATE UNIQUE INDEX IF NOT EXISTS dsa_accounts_username_unique ON dsa_accounts (lower(username)) WHERE username IS NOT NULL;
CREATE TABLE IF NOT EXISTS dsa_sessions (
  token_hash text PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES dsa_accounts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  user_agent text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS dsa_sessions_account_idx ON dsa_sessions(account_id);
CREATE INDEX IF NOT EXISTS dsa_sessions_expiry_idx ON dsa_sessions(expires_at);
CREATE TABLE IF NOT EXISTS dsa_learner_state (
  account_id uuid PRIMARY KEY REFERENCES dsa_accounts(id) ON DELETE CASCADE,
  profile jsonb NOT NULL,
  version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS dsa_oauth_used (
  state_hash text PRIMARY KEY,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS dsa_rate_limits (
  key_hash text NOT NULL,
  bucket bigint NOT NULL,
  count integer NOT NULL DEFAULT 1,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (key_hash, bucket)
);
CREATE INDEX IF NOT EXISTS dsa_rate_expiry_idx ON dsa_rate_limits(expires_at);
