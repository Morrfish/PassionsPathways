-- AI Studio database (Cloudflare D1). Safe to run more than once.

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  email TEXT PRIMARY KEY,                        -- students: "s:" + name; teacher: "teacher" or an email
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'student',          -- student | teacher
  status TEXT NOT NULL DEFAULT 'active',         -- active | pending | blocked
  pin_hash TEXT,                                 -- students: HMAC of their PIN
  pin_salt TEXT,
  daily_override REAL,                           -- NULL = use class setting
  weekly_override REAL,
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  title TEXT NOT NULL,
  template_id TEXT NOT NULL DEFAULT 'free',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS projects_email ON projects(email, deleted, updated_at);

CREATE TABLE IF NOT EXISTS versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  email TEXT NOT NULL,
  kind TEXT NOT NULL,              -- ai | edit
  prompt TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',   -- Claude's short summary of what it built or changed
  html TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '',
  credits REAL NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS versions_project ON versions(project_id, created_at);

-- One row per call to Claude. credits: 1 credit = $0.01 of API cost.
CREATE TABLE IF NOT EXISTS usage (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  kind TEXT NOT NULL,              -- build | coach | explain
  project_id TEXT,
  version_id TEXT,
  model TEXT NOT NULL,
  prompt TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL,            -- running | done | refused | error
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  credits REAL NOT NULL DEFAULT 0,
  day TEXT NOT NULL,               -- local date, YYYY-MM-DD
  week TEXT NOT NULL,              -- local date of that week's Monday
  bonus_credits REAL NOT NULL DEFAULT 0,
  covered_credits REAL NOT NULL DEFAULT 0, -- part of `credits` the teacher covers (reading reference pictures) -- part of `credits` paid from approved bonus credits
  images INTEGER NOT NULL DEFAULT 0,  -- reference pictures sent (kept in the EXPORTS store as img:<id>:<n>)
  created_at INTEGER NOT NULL,
  alive_at INTEGER,                   -- last sign of life of a running build (heartbeat)
  cont_of TEXT,                       -- the cut-off build this one continues
  base_id TEXT                        -- the version a full rewrite started from
);
CREATE INDEX IF NOT EXISTS usage_email_day ON usage(email, day);
CREATE INDEX IF NOT EXISTS usage_email_week ON usage(email, week);
CREATE INDEX IF NOT EXISTS usage_created ON usage(created_at);

CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  version_id TEXT NOT NULL,
  email TEXT NOT NULL,
  reflection TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',   -- pending | approved | denied
  from_teacher INTEGER NOT NULL DEFAULT 0,  -- 1 = credits the teacher gave directly (don't count as a request)
  teacher_note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS requests_status ON requests(status, created_at);
CREATE INDEX IF NOT EXISTS requests_project ON requests(project_id);

CREATE TABLE IF NOT EXISTS login_failures (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  until INTEGER NOT NULL DEFAULT 0
);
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
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,            -- photo1, photo2, ... used in the app as asset:photo1
  media_type TEXT NOT NULL,
  data TEXT NOT NULL,            -- base64
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS assets_project ON assets(project_id, name);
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

-- Text of a build saved in pieces while it streams, so a build that gets cut off can be continued.
CREATE TABLE IF NOT EXISTS partials (
  usage_id TEXT NOT NULL,
  n INTEGER NOT NULL,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (usage_id, n)
);
