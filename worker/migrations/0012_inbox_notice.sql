-- One row, with when the newest message was sent that an email has told the owner about. ADR 0057
CREATE TABLE inbox_notice (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  announced_up_to TEXT NOT NULL
) STRICT;
