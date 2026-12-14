-- Custom competitions only. No score, membership or media changes.
CREATE TABLE IF NOT EXISTS mega_finales (
 hunt_id TEXT PRIMARY KEY REFERENCES hunts(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL,
 payload TEXT NOT NULL CHECK(json_valid(payload))
);
