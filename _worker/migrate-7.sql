-- Priority tags, which only the site owner sets. NULL means no tag.
-- Apply with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-7.sql

ALTER TABLE suggestions ADD COLUMN priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent'));
