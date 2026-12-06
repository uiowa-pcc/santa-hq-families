CREATE TABLE IF NOT EXISTS hunt_capture_captions (
  capture_id TEXT PRIMARY KEY REFERENCES hunt_captures(id) ON DELETE CASCADE,
  caption TEXT NOT NULL CHECK (length(caption) BETWEEN 1 AND 160)
);
