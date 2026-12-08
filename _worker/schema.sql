-- Suggestions for the Fixes plugin, sent from the Suggestions section of the site.
-- Apply with: npx wrangler d1 execute aliucord-suggestions --remote --file=schema.sql

CREATE TABLE IF NOT EXISTS suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
  created_at INTEGER NOT NULL,
  done_at INTEGER,
  -- Optional name the sender chose to show. NULL means anonymous.
  name TEXT,
  -- The site owner's reply, written from the Manage view.
  reply TEXT,
  reply_at INTEGER,
  -- Keyed hash of the sender's IP (HMAC with the IP_SALT secret), never the IP
  -- itself. Used only for rate limiting and bans.
  sender TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS suggestions_status ON suggestions (status, id);
CREATE INDEX IF NOT EXISTS suggestions_sender ON suggestions (sender, created_at);

-- Screenshots, re-encoded in the browser (which also strips their metadata).
CREATE TABLE IF NOT EXISTS images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  suggestion_id INTEGER NOT NULL REFERENCES suggestions (id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  data BLOB NOT NULL
);
CREATE INDEX IF NOT EXISTS images_suggestion ON images (suggestion_id);

CREATE TABLE IF NOT EXISTS bans (
  sender TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

-- Upvotes (1) and downvotes (-1), one per sender per suggestion.
CREATE TABLE IF NOT EXISTS votes (
  suggestion_id INTEGER NOT NULL REFERENCES suggestions (id) ON DELETE CASCADE,
  sender TEXT NOT NULL,
  value INTEGER NOT NULL CHECK (value IN (1, -1)),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (suggestion_id, sender)
);
CREATE INDEX IF NOT EXISTS votes_sender ON votes (sender, created_at);
