> An **aggregate function**, such as `count` or `sum`, turns many rows into one value. **`GROUP BY`** divides the rows into groups first, so you get one value for each group.

```sql
create table screening (id int primary key, film text, hall text, sold int);
insert into screening values
  (1, 'Salt Road', 'Blue', 80),
  (2, 'Salt Road', 'Red', 45),
  (3, 'The Long Tide', 'Blue', 120),
  (4, 'The Long Tide', 'Blue', 110),
  (5, 'Night Ferry', 'Red', 30);

select count(*), sum(sold), max(sold) from screening;

select film, count(*) as screenings, sum(sold) as tickets
from screening
group by film
order by tickets desc;
```

```output
INSERT 5
 count | sum | max
-------+-----+-----
 5     | 385 | 120
 film          | screenings | tickets
---------------+------------+---------
 The Long Tide | 2          | 230
 Salt Road     | 2          | 125
 Night Ferry   | 1          | 30
```

The first query has no groups, so all five rows become one. The second makes a group for each film, and one row for each group.

That leads to the rule that everyone runs into. Once you group, `select` can only show what a whole group has in common: the columns you group by, and aggregates.

```sql
create table screening (id int primary key, film text, hall text, sold int);
insert into screening values
  (1, 'Salt Road', 'Blue', 80),
  (2, 'Salt Road', 'Red', 45),
  (3, 'The Long Tide', 'Blue', 120),
  (4, 'The Long Tide', 'Blue', 110),
  (5, 'Night Ferry', 'Red', 30);

select film, hall, sum(sold) from screening group by film;
```

```output
INSERT 5
ERROR: column "screening.hall" must appear in the GROUP BY clause or be used in an aggregate function
```

"Salt Road" was shown in two halls. Which one should its single row show? The database can't know, so it refuses. Either group by the hall as well, or use an aggregate, such as `min(hall)`.

## WHERE and HAVING

`where` picks rows before they're grouped. `having` picks groups afterwards, so it can use aggregates.

```sql
create table screening (id int primary key, film text, hall text, sold int);
insert into screening values
  (1, 'Salt Road', 'Blue', 80),
  (2, 'Salt Road', 'Red', 45),
  (3, 'The Long Tide', 'Blue', 120),
  (4, 'The Long Tide', 'Blue', 110),
  (5, 'Night Ferry', 'Red', 30);

select film, sum(sold) as tickets
from screening
where hall = 'Blue'
group by film
having sum(sold) > 100;
```

```output
INSERT 5
 film          | tickets
---------------+---------
 The Long Tide | 230
```

First, only screenings in the blue hall are left. Then they're grouped, and then the films with more than 100 tickets are kept. If a condition could go in either place, put it in `where`. Fewer rows have to be grouped.

## What count counts

```sql
create table review (film text, stars int);
insert into review values
  ('Salt Road', 5),
  ('Salt Road', null),
  ('Night Ferry', 5);

select count(*), count(stars), count(distinct stars), round(avg(stars), 1) as average from review;
select sum(stars), count(*) from review where film = 'The Long Tide';
```

```output
INSERT 3
 count | count | count | average
-------+-------+-------+---------
 3     | 2     | 1     | 5.0
 sum  | count
------+-------
 null | 0
```

- `count(*)` counts rows.
- `count(stars)` counts rows where `stars` has a value.
- `count(distinct stars)` counts how many different values there are.

`sum`, `avg`, `min` and `max` skip empty values too. And without any rows at all, `sum` isn't 0. It's `null`. Use `coalesce(sum(stars), 0)` if you need a number, because `coalesce` returns its first argument that isn't `null`.

## Explain it

Answer out loud before you open the points: **what's the difference between WHERE and HAVING?**

<details>
<summary>What a good answer covers</summary>

- `where` filters rows before `group by`, and `having` filters groups after it.
- So `having` can use aggregates such as `sum(sold)`, and `where` can't.
- A condition on a plain column belongs in `where`, so that less has to be grouped.
- After grouping, `select` can only contain grouped columns and aggregates.
- `count(*)` counts rows, and `count(column)` skips the ones where the column is `null`.

</details>
