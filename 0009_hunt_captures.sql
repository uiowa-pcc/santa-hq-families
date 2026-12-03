CREATE TABLE IF NOT EXISTS hunt_captures (
  id TEXT PRIMARY KEY,
  hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  fingerprint TEXT NOT NULL,
  object_key TEXT NOT NULL,
  shared INTEGER NOT NULL CHECK (shared IN (0, 1)),
  team_photo INTEGER NOT NULL CHECK (team_photo IN (0, 1)),
  created_at INTEGER NOT NULL,
  removed INTEGER NOT NULL DEFAULT 0 CHECK (removed IN (0, 1)),
  UNIQUE (hunt_id, player_id, request_id)
);
CREATE INDEX IF NOT EXISTS hunt_captures_recent ON hunt_captures(hunt_id, created_at DESC);
CREATE INDEX IF NOT EXISTS hunt_captures_player ON hunt_captures(hunt_id, player_id);

CREATE TABLE IF NOT EXISTS hunt_capture_clues (
  id TEXT PRIMARY KEY,
  capture_id TEXT NOT NULL REFERENCES hunt_captures(id) ON DELETE CASCADE,
  night_id TEXT NOT NULL DEFAULT '',
  clue_index INTEGER NOT NULL CHECK (clue_index BETWEEN 0 AND 124),
  UNIQUE (capture_id, night_id, clue_index)
);

CREATE TABLE IF NOT EXISTS hunt_moment_uploads (
  hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  post_id TEXT NOT NULL UNIQUE,
  fingerprint TEXT NOT NULL,
  PRIMARY KEY (hunt_id, player_id, request_id)
);
