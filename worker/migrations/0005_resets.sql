-- Every reset that has been applied, so that one sent again is recognised however late it arrives.
CREATE TABLE resets (
  github_id INTEGER NOT NULL REFERENCES players (github_id) ON DELETE CASCADE,
  reset_id TEXT NOT NULL,
  PRIMARY KEY (github_id, reset_id)
) STRICT, WITHOUT ROWID;

INSERT INTO resets (github_id, reset_id) SELECT github_id, last_reset_id FROM players;
