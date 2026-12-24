-- How often each thing on the site is started and solved in a day. ADR 0028 says why nothing here
-- says who by.
CREATE TABLE play_counts (
  item TEXT NOT NULL,
  -- In UTC, such as 2026-12-24.
  day TEXT NOT NULL,
  starts INTEGER NOT NULL DEFAULT 0,
  solves INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (item, day)
) STRICT;

-- For reading the counts in Cloudflare.
CREATE VIEW play_totals AS
SELECT
  item,
  SUM(starts) AS starts,
  SUM(solves) AS solves,
  ROUND(100.0 * SUM(solves) / NULLIF(SUM(starts), 0)) AS percent_solved,
  MAX(day) AS last_played
FROM play_counts
GROUP BY item
ORDER BY starts DESC, item;
