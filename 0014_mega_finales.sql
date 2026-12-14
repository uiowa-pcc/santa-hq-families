-- Mega competitions. No score, membership or media changes.
CREATE TABLE IF NOT EXISTS mega_finales (
 hunt_id TEXT PRIMARY KEY REFERENCES hunts(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL,
 payload TEXT NOT NULL CHECK(json_valid(payload))
);

-- Stable cutover for display only. No player or media backfill.
CREATE TABLE IF NOT EXISTS mega_catalog_versions (
 version TEXT PRIMARY KEY, active_from INTEGER NOT NULL
);
INSERT OR IGNORE INTO mega_catalog_versions(version,active_from)
 VALUES('giant-bulbs',CAST((julianday('now')-2440587.5)*86400000 AS INTEGER));
