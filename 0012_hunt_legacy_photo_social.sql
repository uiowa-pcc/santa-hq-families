CREATE TABLE IF NOT EXISTS hunt_legacy_photo_comments (
  id TEXT PRIMARY KEY,hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  post_key TEXT NOT NULL,player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,
  text TEXT NOT NULL,created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hunt_legacy_photo_comment_post ON hunt_legacy_photo_comments(hunt_id,post_key,created_at);
CREATE TABLE IF NOT EXISTS hunt_legacy_photo_reactions (
  hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,post_key TEXT NOT NULL,
  player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,reaction TEXT NOT NULL,
  PRIMARY KEY(hunt_id,post_key,player_id,reaction)
);
