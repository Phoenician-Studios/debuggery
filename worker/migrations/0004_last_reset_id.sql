-- The id of the last reset does the count's job as well. Every account has one from the start.
UPDATE players SET last_reset_id = lower(hex(randomblob(16))) WHERE last_reset_id IS NULL;
ALTER TABLE players DROP COLUMN reset_count;
