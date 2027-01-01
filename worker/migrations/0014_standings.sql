-- What an admin lets an account do. ADR 0079

ALTER TABLE players ADD COLUMN standing TEXT NOT NULL DEFAULT 'active'
  CHECK (standing IN ('active', 'read-only', 'blocked'));
-- When that last changed, and the id of the admin who did it. Null while nobody has changed it.
ALTER TABLE players ADD COLUMN standing_since TEXT;
ALTER TABLE players ADD COLUMN standing_set_by INTEGER;

-- The standing of a limited or blocked account that was deleted, so that deleting it and signing in
-- again doesn't lift it. Only our server can work out which account a key stands for.
CREATE TABLE kept_standings (
  account_key TEXT PRIMARY KEY NOT NULL,
  standing TEXT NOT NULL CHECK (standing IN ('read-only', 'blocked')),
  since TEXT NOT NULL,
  set_by INTEGER NOT NULL,
  deleted_at TEXT NOT NULL
) STRICT, WITHOUT ROWID;
