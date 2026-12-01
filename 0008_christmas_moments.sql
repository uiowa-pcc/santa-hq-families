-- Additive only. Existing scores and history are never rewritten.
CREATE TABLE IF NOT EXISTS hunt_moment_finds (
  hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  clue INTEGER NOT NULL,
  found_at INTEGER NOT NULL,
  PRIMARY KEY (hunt_id,player_id,source,clue)
);
CREATE INDEX IF NOT EXISTS hunt_moment_finds_recent ON hunt_moment_finds(hunt_id,found_at);

CREATE TRIGGER IF NOT EXISTS hunt_moment_log_finds AFTER UPDATE OF found_json ON hunt_players
WHEN OLD.found_json IS NOT NEW.found_json
BEGIN
  DELETE FROM hunt_moment_finds WHERE hunt_id=NEW.hunt_id AND player_id=NEW.id AND source=''
    AND clue NOT IN (SELECT value FROM json_each(NEW.found_json));
  INSERT OR IGNORE INTO hunt_moment_finds
    SELECT NEW.hunt_id,NEW.id,'',value,NEW.updated_at FROM json_each(NEW.found_json)
    WHERE value NOT IN (SELECT value FROM json_each(OLD.found_json));
END;

-- A linked themed clue is recorded only by the Mega union above. Bonus-only
-- themed clues retain their own identity and never affect the Mega score.
CREATE TRIGGER IF NOT EXISTS hunt_moment_log_night_insert AFTER INSERT ON hunt_night_progress
BEGIN
  INSERT OR IGNORE INTO hunt_moment_finds
    SELECT n.hunt_id,NEW.player_id,NEW.night_id,j.value,NEW.updated_at
    FROM hunt_nights n,json_each(NEW.found_json) j WHERE n.id=NEW.night_id
    AND json_type(n.clues_json,'$['||j.value||'].megaIndex') IS NOT 'integer';
END;
CREATE TRIGGER IF NOT EXISTS hunt_moment_log_night_update AFTER UPDATE OF found_json ON hunt_night_progress
WHEN OLD.found_json IS NOT NEW.found_json
BEGIN
  DELETE FROM hunt_moment_finds WHERE player_id=NEW.player_id AND source=NEW.night_id
    AND clue NOT IN (SELECT value FROM json_each(NEW.found_json));
  INSERT OR IGNORE INTO hunt_moment_finds
    SELECT n.hunt_id,NEW.player_id,NEW.night_id,j.value,NEW.updated_at
    FROM hunt_nights n,json_each(NEW.found_json) j WHERE n.id=NEW.night_id
    AND json_type(n.clues_json,'$['||j.value||'].megaIndex') IS NOT 'integer'
    AND j.value NOT IN (SELECT value FROM json_each(OLD.found_json));
END;

CREATE TABLE IF NOT EXISTS hunt_moments (
  id TEXT PRIMARY KEY,hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,
  caption TEXT NOT NULL,created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hunt_moments_recent ON hunt_moments(hunt_id,created_at);
CREATE TABLE IF NOT EXISTS hunt_moment_media (
  id TEXT PRIMARY KEY,moment_id TEXT NOT NULL REFERENCES hunt_moments(id) ON DELETE CASCADE,
  object_key TEXT NOT NULL,position INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hunt_moment_media_post ON hunt_moment_media(moment_id,position);
CREATE TABLE IF NOT EXISTS hunt_moment_comments (
  id TEXT PRIMARY KEY,hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  post_key TEXT NOT NULL,player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,
  text TEXT NOT NULL,created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hunt_moment_comment_post ON hunt_moment_comments(hunt_id,post_key,created_at);
CREATE TABLE IF NOT EXISTS hunt_moment_reactions (
  hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,post_key TEXT NOT NULL,
  player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,reaction TEXT NOT NULL,
  PRIMARY KEY(hunt_id,post_key,player_id,reaction)
);
