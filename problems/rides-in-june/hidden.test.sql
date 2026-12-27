-- test: counts 0 for a station that only has rides in other months
insert into station values (1, 'Harbor'), (2, 'Old Mill');
insert into ride values
  (1, 1, '2026-06-03 08:15'),
  (2, 2, '2026-05-31 23:59'),
  (3, 2, '2026-08-02 10:00');
-- expect:
--  name     | rides
-- ----------+-------
--  Old Mill | 0
--  Harbor   | 1

-- test: counts a ride on the evening of 30 June, and none that starts at midnight or later
insert into station values (1, 'Harbor');
insert into ride values
  (1, 1, '2026-06-01 00:00'),
  (2, 1, '2026-06-30 23:59:59.5'),
  (3, 1, '2026-07-01 00:00');
-- expect:
--  name   | rides
-- --------+-------
--  Harbor | 2

-- test: leaves out June of another year
insert into station values (1, 'Harbor');
insert into ride values
  (1, 1, '2025-06-03 08:15'),
  (2, 1, '2026-06-03 08:15');
-- expect:
--  name   | rides
-- --------+-------
--  Harbor | 1

-- test: keeps two stations with the same name apart
insert into station values (1, 'Market'), (2, 'Market');
insert into ride values
  (1, 1, '2026-06-03 08:15'),
  (2, 2, '2026-06-04 08:15'),
  (3, 2, '2026-06-05 08:15');
-- expect:
--  name   | rides
-- --------+-------
--  Market | 1
--  Market | 2

-- test: puts stations with the same number of rides in alphabetical order
insert into station values
  (1, 'Old Mill'), (2, 'Museum'), (3, 'Harbor'), (4, 'Castle'), (5, 'Airport');
insert into ride values
  (1, 1, '2026-06-03 08:15'),
  (2, 2, '2026-06-03 08:15'),
  (3, 4, '2026-06-03 08:15'),
  (4, 5, '2026-06-03 08:15'),
  (5, 3, '2026-06-03 08:15'),
  (6, 3, '2026-06-04 08:15');
-- expect:
--  name     | rides
-- ----------+-------
--  Airport  | 1
--  Castle   | 1
--  Museum   | 1
--  Old Mill | 1
--  Harbor   | 2
