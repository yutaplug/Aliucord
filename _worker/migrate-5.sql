-- Lets replies have screenshots: an image with a reply_id belongs to that reply.
-- Apply once with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-5.sql
ALTER TABLE images ADD COLUMN reply_id INTEGER REFERENCES replies (id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS images_reply ON images (reply_id);
