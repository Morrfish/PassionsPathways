-- App exports (Windows and Android). Run once on databases made before this:
--   npx wrangler d1 execute ai-studio --remote --file=migrate-002-exports.sql
CREATE TABLE IF NOT EXISTS export_jobs (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  version_id TEXT NOT NULL,
  email TEXT NOT NULL,
  platform TEXT NOT NULL,             -- windows | android
  status TEXT NOT NULL,               -- queued | building | ready | failed
  token_hash TEXT,                    -- one-time token for the GitHub build; cleared when done
  file_name TEXT NOT NULL DEFAULT '',
  size INTEGER NOT NULL DEFAULT 0,
  error TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS export_jobs_project ON export_jobs(project_id, created_at);
CREATE INDEX IF NOT EXISTS export_jobs_email ON export_jobs(email, created_at);
