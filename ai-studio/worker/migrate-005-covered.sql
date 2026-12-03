-- Part of each call's cost the teacher covers (reading reference pictures). Run once:
--   npx wrangler d1 execute ai-studio --remote --file=migrate-005-covered.sql
ALTER TABLE usage ADD COLUMN covered_credits REAL NOT NULL DEFAULT 0;
