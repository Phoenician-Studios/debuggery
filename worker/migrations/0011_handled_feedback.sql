-- Whether an admin has dealt with a message. ADR 0056
ALTER TABLE feedback ADD COLUMN is_handled INTEGER NOT NULL DEFAULT 0;
