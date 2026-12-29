-- One row, with when the newest question was sent that an email has told the office about.
CREATE TABLE office_notice (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  announced_up_to TEXT NOT NULL
) STRICT;
