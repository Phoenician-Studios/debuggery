-- What visitors told us, waiting to become a Jira ticket. ADR 0024 says why nothing here says who wrote it.
CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  page TEXT,
  sent_at TEXT NOT NULL,
  filed_at TEXT
) STRICT;
