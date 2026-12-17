-- Beta tags: 1 when the sender says they're using the Fixes beta.
-- Apply with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-8.sql

ALTER TABLE suggestions ADD COLUMN beta INTEGER NOT NULL DEFAULT 0 CHECK (beta IN (0, 1));
