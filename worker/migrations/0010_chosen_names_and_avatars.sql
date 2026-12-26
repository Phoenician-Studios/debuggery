-- What players choose to be shown by. ADR 0053 says why the name isn't kept in username. Both are
-- null until they choose, because the release before this one doesn't know these columns.
ALTER TABLE players ADD COLUMN chosen_name TEXT;
ALTER TABLE players ADD COLUMN avatar TEXT;
