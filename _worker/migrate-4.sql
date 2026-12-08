-- Lets suggestions and replies be edited: when their text was last changed.
-- Apply once with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-4.sql
ALTER TABLE suggestions ADD COLUMN edited_at INTEGER;
ALTER TABLE replies ADD COLUMN edited_at INTEGER;
