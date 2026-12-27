-- test: counts the rides of each station in June
insert into station values (1, 'Harbor'), (2, 'Museum');
insert into ride values
  (1, 2, '2026-06-03 08:15'),
  (2, 2, '2026-06-12 17:40'),
  (3, 1, '2026-06-12 18:05'),
  (4, 1, '2026-05-20 09:30');
-- expect:
--  name   | rides
-- --------+-------
--  Harbor | 1
--  Museum | 2

-- test: counts 0 for a station without any rides
insert into station values (1, 'Harbor'), (2, 'Old Mill');
insert into ride values (1, 1, '2026-06-03 08:15');
-- expect:
--  name     | rides
-- ----------+-------
--  Old Mill | 0
--  Harbor   | 1
