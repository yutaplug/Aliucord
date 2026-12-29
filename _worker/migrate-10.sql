-- The site owner's announcement above the suggestions: one row at most, none when there's no announcement.
-- Apply with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-10.sql

CREATE TABLE IF NOT EXISTS announcement (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  text TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
