-- Players who sign in with Google. ADR 0040 says why their github_id is a made-up negative number:
-- it's the player's id in every table, and the release before this one still has to work.
ALTER TABLE players ADD COLUMN google_id TEXT;
CREATE UNIQUE INDEX players_by_google_id ON players (google_id);
