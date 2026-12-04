-- Messages to one student, and the showcase: prompts, the apps in each, and testers' votes. Run once:
--   npx wrangler d1 execute ai-studio --remote --file=migrate-007-challenges.sql
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,            -- the student
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  read_at INTEGER
);
CREATE INDEX IF NOT EXISTS messages_email ON messages(email, created_at);

CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  number INTEGER NOT NULL DEFAULT 0,       -- Prompt 1, Prompt 2, ... (sets the order)
  category TEXT NOT NULL DEFAULT '',
  prompt TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',    -- draft (hidden) | voting | closed
  anonymous INTEGER NOT NULL DEFAULT 1,    -- testers see "App 1" instead of names
  winner_entry_id TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS entries (
  id TEXT PRIMARY KEY,
  challenge_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  version_id TEXT NOT NULL,                -- the version testers see
  email TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (challenge_id, project_id)
);

CREATE TABLE IF NOT EXISTS votes (
  id TEXT PRIMARY KEY,
  challenge_id TEXT NOT NULL,
  entry_id TEXT NOT NULL,
  judge_key TEXT NOT NULL,                 -- random id kept in the tester's browser
  judge_name TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  UNIQUE (challenge_id, judge_key)
);
