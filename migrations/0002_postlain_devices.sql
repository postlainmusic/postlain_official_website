-- Development-only account-bound device registry. Store only client-generated
-- pseudonymous installation hashes, never Android IDs or hardware identifiers.
-- One enrollment per platform; changing a device requires a separate secure transfer.
CREATE TABLE IF NOT EXISTS devices (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 platform TEXT NOT NULL CHECK(platform IN ('android','windows','macos','ios','linux')),
 device_hash TEXT NOT NULL CHECK(length(device_hash)=64),
 label TEXT,
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,
 PRIMARY KEY (user_id,platform)
);
CREATE INDEX IF NOT EXISTS idx_devices_user ON devices(user_id);
