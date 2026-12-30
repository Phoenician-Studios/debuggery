-- Whether an email has told the office about a question.
ALTER TABLE questions ADD COLUMN is_announced INTEGER NOT NULL DEFAULT 0;
