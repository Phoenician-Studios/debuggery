-- What players ask us for help with, and where to answer them. ADR 0058
CREATE TABLE support_tickets (
  number TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  page TEXT,
  state TEXT NOT NULL DEFAULT 'open',
  sent_at TEXT NOT NULL,
  -- The 90 days until a ticket is deleted count from here.
  last_message_at TEXT NOT NULL,
  -- Whether an email has told the owner about it. ADR 0057
  is_announced INTEGER NOT NULL DEFAULT 0
) STRICT;
