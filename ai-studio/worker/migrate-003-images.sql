-- Number of reference pictures sent with a build. Run once:
--   npx wrangler d1 execute ai-studio --remote --file=migrate-003-images.sql
ALTER TABLE usage ADD COLUMN images INTEGER NOT NULL DEFAULT 0;
