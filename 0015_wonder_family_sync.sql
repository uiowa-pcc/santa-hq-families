-- Isolate Wonder HQ records from all existing Santa HQ records.
-- Additive and idempotent; no backfill, rewrite or deletion of existing data.
CREATE TABLE IF NOT EXISTS wonder_family_state (
  household_id TEXT PRIMARY KEY REFERENCES households(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL DEFAULT 1,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
