CREATE TABLE plays (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  synopsis TEXT NOT NULL
);

CREATE TABLE shifts (
  id TEXT PRIMARY KEY,
  play_id TEXT NOT NULL REFERENCES plays (id),
  job TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  volunteer_id TEXT
);
