-- Suggestions for the Fixes plugin, sent from the Suggestions section of the site.
-- Apply with: npx wrangler d1 execute aliucord-suggestions --remote --file=schema.sql

CREATE TABLE IF NOT EXISTS suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
  -- 1 while an open suggestion waits for a reply: the API calls its status tbd.
  waiting INTEGER NOT NULL DEFAULT 0 CHECK (waiting IN (0, 1)),
  created_at INTEGER NOT NULL,
  done_at INTEGER,
  -- When the text was last edited (by its sender or the site owner).
  edited_at INTEGER,
  -- Set by the site owner only. NULL means no priority tag.
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  -- 1 when the sender says they're using the Fixes beta.
  beta INTEGER NOT NULL DEFAULT 0 CHECK (beta IN (0, 1)),
  -- Optional name the sender chose to show. NULL means anonymous.
  name TEXT,
  -- The site owner's single reply from before reply threads; migrate-3.sql copied it into replies. Unused now.
  reply TEXT,
  reply_at INTEGER,
  -- Keyed hash of the sender's IP (HMAC with the IP_SALT secret), never the IP
  -- itself. Used for rate limits, bans, and to let the sender edit it.
  sender TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS suggestions_status ON suggestions (status, id);
CREATE INDEX IF NOT EXISTS suggestions_sender ON suggestions (sender, created_at);

-- Screenshots, re-encoded in the browser (which also strips their metadata), sent with a suggestion
-- or, when reply_id is set, with a reply.
CREATE TABLE IF NOT EXISTS images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  suggestion_id INTEGER NOT NULL REFERENCES suggestions (id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  data BLOB NOT NULL,
  reply_id INTEGER REFERENCES replies (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS images_suggestion ON images (suggestion_id);
CREATE INDEX IF NOT EXISTS images_reply ON images (reply_id);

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

-- Replies under suggestions: the site owner (from_owner 1) and anyone else (0).
CREATE TABLE IF NOT EXISTS replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  suggestion_id INTEGER NOT NULL REFERENCES suggestions (id) ON DELETE CASCADE,
  from_owner INTEGER NOT NULL CHECK (from_owner IN (0, 1)),
  -- HMAC of the writer's IP, like suggestions.sender (NULL for the site owner), and the name they gave.
  sender TEXT,
  name TEXT,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  edited_at INTEGER
);
CREATE INDEX IF NOT EXISTS replies_suggestion ON replies (suggestion_id, id);

-- Log files sent with a suggestion or a reply; only the site owner can download them.
CREATE TABLE IF NOT EXISTS logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  suggestion_id INTEGER NOT NULL REFERENCES suggestions (id) ON DELETE CASCADE,
  reply_id INTEGER REFERENCES replies (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  data BLOB NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS logs_suggestion ON logs (suggestion_id);

-- Videos sent with a suggestion or a reply. The file itself is in KV (the MEDIA namespace) under key.
CREATE TABLE IF NOT EXISTS videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  suggestion_id INTEGER NOT NULL REFERENCES suggestions (id) ON DELETE CASCADE,
  reply_id INTEGER REFERENCES replies (id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  type TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS videos_suggestion ON videos (suggestion_id);
CREATE INDEX IF NOT EXISTS replies_sender ON replies (sender, created_at);

-- The site owner's announcement above the suggestion form: one row at most, none when there's no announcement.
CREATE TABLE IF NOT EXISTS announcement (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  text TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
