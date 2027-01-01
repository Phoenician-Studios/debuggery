-- Whether an email has told the owner about an account's refused requests that day. ADR 0081
ALTER TABLE refusals ADD COLUMN is_announced INTEGER NOT NULL DEFAULT 0;
