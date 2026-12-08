-- Adds names, owner replies and votes to a database made with the first schema.sql.
-- Apply once with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-2.sql

ALTER TABLE suggestions ADD COLUMN name TEXT;
ALTER TABLE suggestions ADD COLUMN reply TEXT;
ALTER TABLE suggestions ADD COLUMN reply_at INTEGER;

CREATE TABLE IF NOT EXISTS votes (
  suggestion_id INTEGER NOT NULL REFERENCES suggestions (id) ON DELETE CASCADE,
  sender TEXT NOT NULL,
  value INTEGER NOT NULL CHECK (value IN (1, -1)),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (suggestion_id, sender)
);
CREATE INDEX IF NOT EXISTS votes_sender ON votes (sender, created_at);
