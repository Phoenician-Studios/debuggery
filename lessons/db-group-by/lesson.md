> An **aggregate function**, such as `count` or `sum`, calculates one value from many rows. **`GROUP BY`** divides the rows into groups first, so you get one value for each group.

Many reports come down to this: sales for each month, orders for each customer, errors for each hour. The database can add up millions of rows and send you twelve numbers, which is far faster than loading all of the rows into your program and adding them up there.

A cinema wants to know how its screenings are selling. The first query looks at all of them together, and the second one at each film:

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

The first query has no groups, so all five rows become one. The second one creates a group for each film, and returns one row for each group.

That leads to a rule. Once you group, each row of the result stands for several rows of the table. `select` can therefore only show what a whole group has in common: the columns that you group by, and aggregates. This query asks for the hall as well:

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

"Salt Road" was shown in two halls, so which one should its single row show? The database can't know, and it refuses to guess. Either group by the hall as well, which gives you a row for each film and hall, or say how to choose one, for example with `min(hall)`.

PostgreSQL allows one more case. If you group by the primary key of a table, you can show its other columns too, because the key already decides them. With a table of films, `group by film.id` lets you select `film.title`.

## WHERE and HAVING

`where` picks rows before they're grouped. `having` picks groups afterward, so it can use aggregates, which `where` can't. The cinema looks for the films that sold more than 100 tickets in the blue hall, which takes both:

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

First, only the screenings in the blue hall are kept. They're grouped by film, and then only the films with more than 100 tickets remain. If a condition could go in either place, put it in `where`, because then fewer rows have to be grouped.

## What count counts

`count` can answer three different questions, and picking the wrong one is a common cause of reports that don't agree with each other. In this example, visitors leave a review with or without stars. The second query asks about a film that has no reviews at all:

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

- `count(*)` counts rows, so it counts all three reviews.
- `count(stars)` counts the rows where `stars` has a value, which is two of them.
- `count(distinct stars)` counts how many different values there are. Both reviews gave five stars, so that's one.

`sum`, `avg`, `min` and `max` skip missing values too. That's why the average is 5.0: it's the average of the two reviews that have stars.

Look at the last result as well. Without any rows, `sum` is `null`, not 0, and a program that expects a number can fail on it. Use `coalesce(sum(stars), 0)`, because `coalesce` returns its first argument that isn't `null`.

## Explain it

Answer out loud before you open the points: **what's the difference between WHERE and HAVING?**

<details>
<summary>What a good answer covers</summary>

- `where` filters rows before `group by`, and `having` filters groups after it.
- So `having` can use aggregates such as `sum(sold)`, and `where` can't.
- A condition on a plain column belongs in `where`, so that less has to be grouped.
- After grouping, `select` can only contain grouped columns, columns that depend on a grouped primary key, and aggregates.
- `count(*)` counts rows, and `count(column)` skips the ones where the column is `null`.

</details>
