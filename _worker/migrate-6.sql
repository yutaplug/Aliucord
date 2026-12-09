-- Votes on your own suggestion are no longer allowed: remove the ones cast before that.
-- Apply with: npx wrangler@4 d1 execute aliucord-suggestions --remote --file=migrate-6.sql

DELETE FROM votes
WHERE EXISTS (SELECT 1 FROM suggestions s WHERE s.id = votes.suggestion_id AND s.sender = votes.sender);
