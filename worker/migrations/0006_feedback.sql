-- What visitors told us. ADR 0024 says why nothing here says who wrote it.
CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  page TEXT,
  sent_at TEXT NOT NULL
) STRICT;
