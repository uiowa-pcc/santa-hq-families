CREATE TABLE IF NOT EXISTS family_calendar_links(
 household_id TEXT PRIMARY KEY REFERENCES households(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL UNIQUE,
 selection TEXT NOT NULL,
 zone TEXT NOT NULL,
 season INTEGER NOT NULL,
 revision INTEGER NOT NULL
);
