-- One row for each player who has signed in. ADR 0006 says why each field is kept.
CREATE TABLE players (
  github_id INTEGER PRIMARY KEY,
  username TEXT NOT NULL,
  reset_count INTEGER NOT NULL DEFAULT 0,
  signed_up_at TEXT NOT NULL,
  last_played_at TEXT NOT NULL
) STRICT;
