-- Websites and online services a student's app asks to connect to, approved by the teacher. Run once:
--   npx wrangler d1 execute ai-studio --remote --file=migrate-009-connections.sql
CREATE TABLE IF NOT EXISTS connections (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  email TEXT NOT NULL,
  host TEXT NOT NULL,                   -- e.g. api.open-meteo.com (https only)
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | denied
  teacher_note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS connections_project ON connections(project_id, status);
CREATE INDEX IF NOT EXISTS connections_status ON connections(status, created_at);
