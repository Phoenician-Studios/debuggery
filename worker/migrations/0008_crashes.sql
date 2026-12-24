-- How often our own code breaks in visitors' browsers in a day. ADR 0032 says what's left out.
CREATE TABLE crashes (
  -- In UTC, such as 2026-12-24.
  day TEXT NOT NULL,
  -- The commit the site was built from.
  version TEXT NOT NULL,
  -- The built file, line and column.
  place TEXT NOT NULL,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  -- The home page is /.
  page TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, version, place, name, message, page)
) STRICT;
