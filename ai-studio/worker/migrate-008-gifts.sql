-- Credits the teacher gives a student directly (not a student request). Run once:
--   npx wrangler d1 execute ai-studio --remote --file=migrate-008-gifts.sql
ALTER TABLE bonus_requests ADD COLUMN from_teacher INTEGER NOT NULL DEFAULT 0;
