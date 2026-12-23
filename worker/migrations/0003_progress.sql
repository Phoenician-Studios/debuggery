-- Names the last reset, so that sending it twice clears things once.
ALTER TABLE players ADD COLUMN last_reset_id TEXT;

-- What each player has done. ADR 0006 says why each field is kept.
CREATE TABLE best_scores (
  github_id INTEGER NOT NULL REFERENCES players (github_id) ON DELETE CASCADE,
  level_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  PRIMARY KEY (github_id, level_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE opened_galaxies (
  github_id INTEGER NOT NULL REFERENCES players (github_id) ON DELETE CASCADE,
  galaxy_id TEXT NOT NULL,
  PRIMARY KEY (github_id, galaxy_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE solved_problems (
  github_id INTEGER NOT NULL REFERENCES players (github_id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL,
  PRIMARY KEY (github_id, problem_id)
) STRICT, WITHOUT ROWID;
