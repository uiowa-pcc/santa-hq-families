CREATE TABLE IF NOT EXISTS kid_sessions (
 token_hash TEXT PRIMARY KEY,
 household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS kid_sessions_expiry ON kid_sessions(expires_at);
CREATE TABLE IF NOT EXISTS kid_preferences (
 household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
 child_id TEXT NOT NULL,
 data TEXT NOT NULL,
 PRIMARY KEY (household_id,child_id)
);
CREATE TABLE IF NOT EXISTS kid_opened_letters (
 household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
 message_id TEXT NOT NULL,
 reply TEXT NOT NULL,
 PRIMARY KEY (household_id,message_id)
);
