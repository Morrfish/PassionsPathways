-- Mr. Morris's Game Studio database.
CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY, json TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS students (
  key TEXT PRIMARY KEY, name TEXT NOT NULL, salt TEXT NOT NULL, pin_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', created_at INTEGER NOT NULL, last_seen INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS login_failures (key TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL);
-- A game's rules, things and levels (pictures and sounds live in game_assets).
CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY, owner TEXT NOT NULL, title TEXT NOT NULL, json TEXT NOT NULL,
  assignment_id TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT, deleted INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS games_owner ON games (owner, deleted, updated_at);
-- One row per picture (a:<id>) or sound (s:<id>), so one big picture never makes a game too big to save.
CREATE TABLE IF NOT EXISTS game_assets (game_id TEXT NOT NULL, key TEXT NOT NULL, fp TEXT NOT NULL, json TEXT NOT NULL, PRIMARY KEY (game_id, key));
-- Questions, update requests, answers and messages between a student and the teacher.
-- student = '*' for a message to the whole class.
CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY, student TEXT NOT NULL, sender TEXT NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL,
  game_id TEXT, reply_to TEXT, status TEXT NOT NULL DEFAULT 'open', created_at INTEGER NOT NULL, read_at INTEGER);
CREATE INDEX IF NOT EXISTS notes_student ON notes (student, created_at);
CREATE TABLE IF NOT EXISTS note_reads (note_id TEXT NOT NULL, student TEXT NOT NULL, PRIMARY KEY (note_id, student));
CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, details TEXT NOT NULL, due TEXT, starter_game TEXT, template TEXT,
  status TEXT NOT NULL DEFAULT 'open', created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS submissions (
  assignment_id TEXT NOT NULL, student TEXT NOT NULL, game_id TEXT NOT NULL, submitted_at INTEGER NOT NULL,
  feedback TEXT, grade TEXT, PRIMARY KEY (assignment_id, student));
CREATE TABLE IF NOT EXISTS media (key TEXT PRIMARY KEY, owner TEXT NOT NULL, type TEXT NOT NULL, size INTEGER NOT NULL, created_at INTEGER NOT NULL);

-- Every time Claude changed a game for the teacher, with what it cost (US dollars).
CREATE TABLE IF NOT EXISTS ai_log (id TEXT PRIMARY KEY, game_id TEXT, request TEXT, model TEXT, input_tokens INTEGER, output_tokens INTEGER, cost REAL, created_at INTEGER);
CREATE INDEX IF NOT EXISTS ai_log_time ON ai_log (created_at);

-- The Showroom: games students share for the class to play. Each entry plays a snapshot copy
-- (a games row owned by '~show'), so editing the real game never breaks it mid-play.
CREATE TABLE IF NOT EXISTS show_entries (
  id TEXT PRIMARY KEY, owner TEXT NOT NULL, game_id TEXT NOT NULL, snap_id TEXT NOT NULL, title TEXT NOT NULL,
  blurb TEXT NOT NULL DEFAULT '', thumb TEXT, challenge_id TEXT, status TEXT NOT NULL DEFAULT 'pending',
  plays INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS show_entries_status ON show_entries (status, updated_at);
CREATE TABLE IF NOT EXISTS show_challenges (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, details TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'open', created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS show_likes (entry_id TEXT NOT NULL, voter TEXT NOT NULL, PRIMARY KEY (entry_id, voter));
CREATE TABLE IF NOT EXISTS show_votes (challenge_id TEXT NOT NULL, voter TEXT NOT NULL, entry_id TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (challenge_id, voter));

-- Apps built from a game by GitHub Actions (.github/workflows/game-studio-export.yml).
-- The game page, its icons and the finished file live in the MEDIA KV store (x_<job>_...).
CREATE TABLE IF NOT EXISTS export_jobs (
  id TEXT PRIMARY KEY, game_id TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, status TEXT NOT NULL,
  token_hash TEXT, file_name TEXT, size INTEGER, error TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS export_jobs_game ON export_jobs (game_id, created_at);
