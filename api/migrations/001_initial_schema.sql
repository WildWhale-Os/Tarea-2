CREATE SCHEMA IF NOT EXISTS app;

CREATE TABLE app.users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(50) NOT NULL DEFAULT 'viewer'
                  CHECK (role IN ('admin', 'editor', 'viewer')),
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ DEFAULT NULL
);

CREATE INDEX idx_users_email ON app.users(email) WHERE deleted_at IS NULL;

CREATE TABLE app.refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ DEFAULT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_user_active
  ON app.refresh_tokens(user_id)
  WHERE revoked_at IS NULL;

CREATE TABLE app.token_blacklist (
  jti         VARCHAR(36) PRIMARY KEY,
  user_id     UUID NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_token_blacklist_expires ON app.token_blacklist(expires_at);

CREATE OR REPLACE FUNCTION app.user_get_by_email(p_email VARCHAR)
RETURNS JSON AS $$
  SELECT row_to_json(u)
  FROM (
    SELECT id, email, password_hash, role, is_active AS "isActive",
           created_at AS "createdAt", updated_at AS "updatedAt", deleted_at AS "deletedAt"
    FROM app.users
    WHERE email = p_email AND deleted_at IS NULL
  ) u;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.user_get_by_id(p_id UUID)
RETURNS JSON AS $$
  SELECT row_to_json(u)
  FROM (
    SELECT id, email, role
    FROM app.users
    WHERE id = p_id AND deleted_at IS NULL
  ) u;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.user_refresh_token_insert(
  p_user_id UUID,
  p_token_hash VARCHAR,
  p_expires_at TIMESTAMPTZ
) RETURNS VOID AS $$
  INSERT INTO app.refresh_tokens(user_id, token_hash, expires_at)
  VALUES (p_user_id, p_token_hash, p_expires_at);
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION app.user_refresh_tokens_get_active(p_user_id UUID)
RETURNS JSON AS $$
  SELECT json_agg(row_to_json(t))
  FROM (
    SELECT id, token_hash AS "tokenHash"
    FROM app.refresh_tokens
    WHERE user_id = p_user_id
      AND revoked_at IS NULL
      AND expires_at > NOW()
  ) t;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.user_refresh_token_revoke(p_token_id UUID)
RETURNS VOID AS $$
  UPDATE app.refresh_tokens SET revoked_at = NOW() WHERE id = p_token_id;
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION app.user_refresh_tokens_revoke_all(p_user_id UUID)
RETURNS VOID AS $$
  UPDATE app.refresh_tokens SET revoked_at = NOW()
  WHERE user_id = p_user_id AND revoked_at IS NULL;
$$ LANGUAGE SQL;

CREATE OR REPLACE FUNCTION app.token_blacklist_insert(
  p_jti VARCHAR,
  p_user_id UUID,
  p_expires_at TIMESTAMPTZ
) RETURNS VOID AS $$
  INSERT INTO app.token_blacklist(jti, user_id, expires_at)
  VALUES (p_jti, p_user_id, p_expires_at)
  ON CONFLICT (jti) DO NOTHING;
$$ LANGUAGE SQL;
