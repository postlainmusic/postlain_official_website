-- POSTLAIN native identity schema. Apply explicitly after 0001; deployment does not imply migration.
CREATE TABLE IF NOT EXISTS native_nonces (
 nonce_hash TEXT PRIMARY KEY NOT NULL,
 device_hash TEXT NOT NULL CHECK(length(device_hash)=64),
 platform TEXT NOT NULL CHECK(platform IN ('android','windows','macos','ios','linux')),
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_native_nonces_expiry ON native_nonces(expires_at);
CREATE TABLE IF NOT EXISTS native_sessions (
 token_hash TEXT PRIMARY KEY NOT NULL,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 platform TEXT NOT NULL,
 device_hash TEXT NOT NULL CHECK(length(device_hash)=64),
 created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL,
 revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_native_sessions_user ON native_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_native_sessions_expiry ON native_sessions(expires_at);
CREATE TABLE IF NOT EXISTS entitlements (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL CHECK(revision>0),
 tier TEXT NOT NULL CHECK(tier IN ('free','plus','pro','elite','lifetime')),
 scope INTEGER NOT NULL DEFAULT 0 CHECK(scope>=0),
 status TEXT NOT NULL CHECK(status IN ('active','revoked')),
 created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL,
 PRIMARY KEY(user_id,revision)
);
CREATE INDEX IF NOT EXISTS idx_entitlements_user ON entitlements(user_id,status);
ALTER TABLE users ADD COLUMN phone_verified_at INTEGER;

-- Native one-time device transfer. Tokens are stored only as hashes.
-- Apply only with the normal D1 migration/backup gate.
CREATE TABLE IF NOT EXISTS native_device_transfers (
 token_hash TEXT PRIMARY KEY NOT NULL,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 platform TEXT NOT NULL CHECK(platform IN ('android','windows','macos','ios','linux')),
 from_device_hash TEXT NOT NULL CHECK(length(from_device_hash)=64),
 to_device_hash TEXT NOT NULL CHECK(length(to_device_hash)=64),
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 consumed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_native_device_transfers_expiry
 ON native_device_transfers(expires_at);
CREATE INDEX IF NOT EXISTS idx_native_device_transfers_user_platform
 ON native_device_transfers(user_id,platform);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_ci ON users(lower(username)) WHERE username IS NOT NULL;
