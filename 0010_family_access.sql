-- Add-only. Existing households, sessions, records, and media are unchanged.
CREATE TABLE IF NOT EXISTS family_devices (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  household_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  access_epoch INTEGER NOT NULL DEFAULT 0,
  idle_minutes INTEGER NOT NULL DEFAULT 15 CHECK (idle_minutes IN (2,5,15,30)),
  FOREIGN KEY (user_id,household_id) REFERENCES memberships(user_id,household_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS family_devices_user ON family_devices(user_id);
CREATE INDEX IF NOT EXISTS family_devices_expiry ON family_devices(expires_at);
CREATE TABLE IF NOT EXISTS surprise_pins (
  household_id TEXT PRIMARY KEY REFERENCES households(id) ON DELETE CASCADE,
  salt TEXT NOT NULL,
  verifier TEXT NOT NULL,
  revision TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS surprise_unlocks (
  device_hash TEXT PRIMARY KEY REFERENCES family_devices(token_hash) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  pin_revision TEXT NOT NULL,
  idle_until INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS family_adult_checks (
  device_hash TEXT PRIMARY KEY REFERENCES family_devices(token_hash) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL
);
