-- Bonus credit requests. Run once:
--   npx wrangler d1 execute ai-studio --remote --file=migrate-004-bonus.sql
ALTER TABLE usage ADD COLUMN bonus_credits REAL NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS bonus_requests (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  amount REAL NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',   -- pending | approved | denied
  month TEXT NOT NULL,                      -- YYYY-MM in the school's time zone
  teacher_note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS bonus_email_month ON bonus_requests(email, month);
CREATE INDEX IF NOT EXISTS bonus_status ON bonus_requests(status, created_at);
