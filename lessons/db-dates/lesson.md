> A **half-open range** is a range that includes its start and leaves out its end, such as every moment from the start of May 1 up to, but not including, the start of June 1. It's the reliable way to select a day, a month or a year in SQL.

Questions about time come in two kinds: which rows belong to a period, and how much happened on each day of it. A small mistake in either one doesn't cause an error. The numbers are only a little too low, or land on the wrong day, and somebody notices when the report doesn't match the payments.

A karaoke bar in Portland rents out its rooms in the evening. Both of these queries look for the rentals in May. (The first line sets the time zone of the connection, which the next section comes back to.)

```sql
set time zone 'America/Los_Angeles';

create table rental (id int primary key, room text, started_at timestamptz);
insert into rental values
  (1, 'Blue', '2026-05-01 19:00'),
  (2, 'Red', '2026-05-30 21:00'),
  (3, 'Blue', '2026-05-31 18:30'),
  (4, 'Red', '2026-06-01 20:00');

select id, started_at from rental
where started_at between '2026-05-01' and '2026-05-31';

select id, started_at from rental
where started_at >= '2026-05-01' and started_at < '2026-06-01';
```

```output
SET
INSERT 4
 id | started_at
----+------------------------
 1  | 2026-05-01 19:00:00-07
 2  | 2026-05-30 21:00:00-07
 id | started_at
----+------------------------
 1  | 2026-05-01 19:00:00-07
 2  | 2026-05-30 21:00:00-07
 3  | 2026-05-31 18:30:00-07
```

The first query loses the last evening of the month. A date without a time means midnight at the start of that day, so the range ends as May 31 begins.

Two repairs come to mind, and neither one is right. `between` includes both of its ends, so with `'2026-06-01'` it would also return a rental that starts at midnight on June 1, and that one would be in the report for June as well. With `'2026-05-31 23:59:59'`, it would miss a rental in the last second, because a `timestamptz` is stored to the microsecond.

A half-open range has neither problem. Each period ends exactly where the next one starts, so every row is in exactly one of them, and you don't need to know how many days the month has. For a column of the type `date`, `between` works too, because a day has no hours to lose.

You could also compare the month itself, with `date_trunc('month', started_at) = '2026-05-01'`. That finds the same rows, but it has to calculate the month of every row first and [can't use an index](/lessons/db-indexes) on `started_at`. Leave the column as it is, and put the calculation on the other side.

## Whose midnight?

May starts nine hours earlier in Paris than in Portland. PostgreSQL reads `'2026-05-01'` in the time zone of the connection, and on many servers that's UTC. Here are the same rentals and the correct query from above, on such a connection. The values now name their own zone, so the moments that are stored haven't changed:

```sql
set time zone 'UTC';

create table rental (id int primary key, room text, started_at timestamptz);
insert into rental values
  (1, 'Blue', '2026-05-01 19:00 America/Los_Angeles'),
  (2, 'Red', '2026-05-30 21:00 America/Los_Angeles'),
  (3, 'Blue', '2026-05-31 18:30 America/Los_Angeles'),
  (4, 'Red', '2026-06-01 20:00 America/Los_Angeles');

select id, started_at from rental
where started_at >= '2026-05-01' and started_at < '2026-06-01';

select id, started_at from rental
where started_at >= timestamp '2026-05-01' at time zone 'America/Los_Angeles'
  and started_at < timestamp '2026-06-01' at time zone 'America/Los_Angeles';
```

```output
SET
INSERT 4
 id | started_at
----+------------------------
 1  | 2026-05-02 02:00:00+00
 2  | 2026-05-31 04:00:00+00
 id | started_at
----+------------------------
 1  | 2026-05-02 02:00:00+00
 2  | 2026-05-31 04:00:00+00
 3  | 2026-06-01 01:30:00+00
```

The last evening is missing again. At half past six in Portland, it's already June in UTC. On a developer's laptop in Portland, where the connection often has the local time zone, the same query is right.

`at time zone` in the second query says which midnight you mean. It works in both directions:

- **From a `timestamp` to a `timestamptz`:** it takes a date and time on the clock in that zone, and returns the moment.
- **From a `timestamptz` to a `timestamp`:** it takes a moment, and returns what the clock in that zone shows.

Use the name of the zone, and not an offset such as `-07`. Portland is seven hours behind UTC in summer and eight in winter, and governments change these rules now and then. The name follows the rules, and the offset doesn't.

## Totals for each day

To count the rentals of each day, convert each moment to a date and group by it. The conversion to local time has to come first:

```sql
set time zone 'UTC';

create table rental (id int primary key, room text, started_at timestamptz);
insert into rental values
  (1, 'Blue', '2026-05-29 19:00 America/Los_Angeles'),
  (2, 'Red', '2026-05-29 20:30 America/Los_Angeles'),
  (3, 'Blue', '2026-05-31 18:30 America/Los_Angeles');

select started_at::date as utc_day, count(*) as rentals
from rental group by utc_day order by utc_day;

select (started_at at time zone 'America/Los_Angeles')::date as day, count(*) as rentals
from rental group by day order by day;
```

```output
SET
INSERT 3
 utc_day    | rentals
------------+---------
 2026-05-30 | 2
 2026-06-01 | 1
 day        | rentals
------------+---------
 2026-05-29 | 2
 2026-05-31 | 1
```

(PostgreSQL and MySQL let `group by` use a name from `select`. Some other databases want the whole expression there.)

The first result has the right numbers on the wrong days. The second one is right, but May 30 isn't in it. Nobody rented a room that evening, so there's no row to group, and a chart made from this result would draw a line straight from the 29th to the 31st.

If you want a 0 for that day, start from a list of all days. `generate_series` creates one that includes both of its ends. Each day is then a half-open range of its own, from one midnight in Portland to the next, and a `left join` keeps the days without a rental:

```sql
set time zone 'UTC';

create table rental (id int primary key, room text, started_at timestamptz);
insert into rental values
  (1, 'Blue', '2026-05-29 19:00 America/Los_Angeles'),
  (2, 'Red', '2026-05-29 20:30 America/Los_Angeles'),
  (3, 'Blue', '2026-05-31 18:30 America/Los_Angeles');

select day::date, count(rental.id) as rentals
from generate_series(timestamp '2026-05-29', timestamp '2026-05-31', interval '1 day') as day
left join rental
  on rental.started_at >= day at time zone 'America/Los_Angeles'
  and rental.started_at < (day + interval '1 day') at time zone 'America/Los_Angeles'
group by day
order by day;
```

```output
SET
INSERT 3
 day        | rentals
------------+---------
 2026-05-29 | 2
 2026-05-30 | 0
 2026-05-31 | 1
```

The `rental` table is only compared by its plain column, so an index on `started_at` can find the rentals of each day.

Count a column of the joined table here, not `count(*)`. May 30 still has one row in the result of the join, with `null` in place of a rental, and `count(*)` would count it.

MySQL doesn't have `generate_series`. A **calendar table**, with one row for each day of the coming years, does the same job in any database.

For months, use `date_trunc('month', started_at at time zone 'America/Los_Angeles')::date`. It returns the first day of the month, so May 2025 and May 2026 stay apart. `extract(month from ...)` returns 5 for both, so a `group by` on it adds them together.

## Adding and subtracting time

An **interval** is a length of time, such as `interval '1 month'`. You can add one to a date or a timestamp, and you get one when you subtract two timestamps. (Subtracting two values of the type `date` gives you an integer, the number of days.) `where started_at >= now() - interval '7 days' and started_at < now()` finds everything from the last seven days, up to this moment.

Months have different lengths, though, and that makes them behave unlike numbers. A choir rents the large room every month, starting on January 31:

```sql
select
  (date '2026-01-31' + interval '1 month')::date as february,
  (date '2026-01-31' + interval '1 month' + interval '1 month')::date as step_by_step,
  (date '2026-01-31' + interval '2 months')::date as from_the_start;
```

```output
 february   | step_by_step | from_the_start
------------+--------------+----------------
 2026-02-28 | 2026-03-28   | 2026-03-31
```

February has no 31st, so PostgreSQL takes its last day. If you add the next month to that result, the choir has moved to the 28th for good. Calculate each date from the first one instead.

Rooms are paid for by the minute, so the bar has to convert the length of each rental to a number of minutes:

```sql
create table rental (room text, started_at timestamptz, ended_at timestamptz);
insert into rental values ('Red', '2026-05-30 21:00', '2026-05-30 22:45');

select ended_at - started_at as duration,
  extract(minute from ended_at - started_at) as wrong,
  round(extract(epoch from ended_at - started_at) / 60) as minutes
from rental;
```

```output
INSERT 1
 duration | wrong | minutes
----------+-------+---------
 01:45:00 | 45    | 105
```

`extract(minute ...)` reads one part of "1 hour and 45 minutes", like the minute hand of a clock. For the whole length, take `epoch`, which is the number of seconds, and divide it by 60.

A day isn't always 24 hours either, because [the clocks change](/lessons/dates) twice a year in many places. `interval '1 day'` keeps the time of day in the connection's time zone, and `interval '24 hours'` doesn't.

## Explain it

Answer out loud before you open the points: **a shop in Portland wants its number of orders for each day in May. What does your query have to get right?**

<details>
<summary>What a good answer covers</summary>

- The range is half-open: from the start of May 1, and before the start of June 1. `between` with May 31 loses the last day.
- Midnight is midnight in Portland. Say so with `at time zone`, because the connection is often in UTC.
- If you group the orders by day, convert each moment to local time first, and then to a date.
- Days without orders are missing from those groups. Start from `generate_series` instead, and add the orders of each day with a `left join`.
- Compare the plain column with the two ends of a range, so that an index on it can be used.

</details>
