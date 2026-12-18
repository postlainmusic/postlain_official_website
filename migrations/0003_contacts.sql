-- One pending invitation per sender. A successful insertion consumes it atomically.
CREATE TABLE IF NOT EXISTS friend_codes(
  owner TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  digest TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS contacts(
  sender TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created INTEGER NOT NULL, CHECK(sender<>recipient), PRIMARY KEY(sender,recipient)
);
CREATE INDEX IF NOT EXISTS contacts_recipient ON contacts(recipient);
CREATE TRIGGER IF NOT EXISTS consume_code AFTER INSERT ON contacts
BEGIN DELETE FROM friend_codes WHERE owner=NEW.sender; END;
