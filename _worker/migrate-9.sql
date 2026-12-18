-- TBD: 1 while an open suggestion waits for a reply from its sender.
-- Apply with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-9.sql

ALTER TABLE suggestions ADD COLUMN waiting INTEGER NOT NULL DEFAULT 0 CHECK (waiting IN (0, 1));
