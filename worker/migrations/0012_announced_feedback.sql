-- Whether an email has told the owner about a message. ADR 0057
ALTER TABLE feedback ADD COLUMN is_announced INTEGER NOT NULL DEFAULT 0;
