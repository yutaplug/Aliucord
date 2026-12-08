-- Adds replies (by the site owner and anyone else), log files and videos.
-- Apply once with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-3.sql

CREATE TABLE IF NOT EXISTS replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  suggestion_id INTEGER NOT NULL REFERENCES suggestions (id) ON DELETE CASCADE,
  -- 1 for the site owner, 0 for anyone else.
  from_owner INTEGER NOT NULL CHECK (from_owner IN (0, 1)),
  -- HMAC of the writer's IP, like suggestions.sender (NULL for the site owner), and the name they gave.
  sender TEXT,
  name TEXT,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS replies_suggestion ON replies (suggestion_id, id);

-- Log files (text, usually gzipped in the browser), sent with a suggestion or a reply.
-- Only the site owner can download them.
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

-- Videos sent with a suggestion or a reply. The file itself is in R2 (the MEDIA bucket) under key.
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

-- The single owner reply each suggestion could have before becomes the first message of its thread.
INSERT INTO replies (suggestion_id, from_owner, text, created_at)
  SELECT id, 1, reply, COALESCE(reply_at, created_at) FROM suggestions WHERE reply IS NOT NULL;
CREATE INDEX IF NOT EXISTS replies_sender ON replies (sender, created_at);
