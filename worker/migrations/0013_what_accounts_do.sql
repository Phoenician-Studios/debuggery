-- What an admin can see about an account. ADR 0078

-- The first time it started and solved each thing on the site.
CREATE TABLE activity (
  github_id INTEGER NOT NULL REFERENCES players (github_id) ON DELETE CASCADE,
  item TEXT NOT NULL,
  event TEXT NOT NULL CHECK (event IN ('start', 'solve')),
  at TEXT NOT NULL,
  PRIMARY KEY (github_id, item, event)
) STRICT, WITHOUT ROWID;

-- How many of its requests the API refused each day, and why.
CREATE TABLE refusals (
  github_id INTEGER NOT NULL REFERENCES players (github_id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  reason TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (github_id, day, reason)
) STRICT, WITHOUT ROWID;
