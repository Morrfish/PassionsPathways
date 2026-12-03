-- Students' own pictures used inside their apps. Run once:
--   npx wrangler d1 execute ai-studio --remote --file=migrate-006-assets.sql
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,            -- photo1, photo2, ... used in the app as asset:photo1
  media_type TEXT NOT NULL,
  data TEXT NOT NULL,            -- base64
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS assets_project ON assets(project_id, name);
