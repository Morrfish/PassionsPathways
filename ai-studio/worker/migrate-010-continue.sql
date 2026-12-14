-- Continue a build that was cut off: the text written so far is saved in pieces while it streams.
ALTER TABLE usage ADD COLUMN alive_at INTEGER;   -- last sign of life of a running build (heartbeat)
ALTER TABLE usage ADD COLUMN cont_of TEXT;       -- the cut-off build this one continues
ALTER TABLE usage ADD COLUMN base_id TEXT;       -- the version a full rewrite started from (for continuing it)
CREATE TABLE IF NOT EXISTS partials (
  usage_id TEXT NOT NULL,
  n INTEGER NOT NULL,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (usage_id, n)
);
