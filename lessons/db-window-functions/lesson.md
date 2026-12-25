> A **window function** calculates a value for each row from other rows that are related to it, such as all rows of the same film. Unlike `GROUP BY`, it keeps every row.

Many questions compare a row with the rows around it. How much of the film's total did this screening sell? Which order was each customer's first? Did we sell more than yesterday? With `group by`, the individual rows are gone by the time you have the total. Without window functions, you'd have to join the table to a grouped version of itself.

A cinema wants to see each screening next to the total of its film. The word `over` turns `sum` into a window function, and `partition by` says which rows belong together:

```sql
create table screening (id int primary key, film text, hall text, sold int);
insert into screening values
  (1, 'Salt Road', 'Blue', 80),
  (2, 'Salt Road', 'Red', 45),
  (3, 'The Long Tide', 'Blue', 120),
  (4, 'The Long Tide', 'Blue', 110),
  (5, 'Night Ferry', 'Red', 30);

select id, film, sold, sum(sold) over (partition by film) as film_total
from screening
order by id;
```

```output
INSERT 5
 id | film          | sold | film_total
----+---------------+------+------------
 1  | Salt Road     | 80   | 125
 2  | Salt Road     | 45   | 125
 3  | The Long Tide | 120  | 230
 4  | The Long Tide | 110  | 230
 5  | Night Ferry   | 30   | 30
```

`group by` would have returned three rows, one for each film. Here, all five are still there, and each knows the total of its film. Dividing `sold` by that total would give you each screening's share.

## The best of each group

"Find the best screening of each film" is a common interview question, and it comes up at work just as often: the latest message of each conversation, or the cheapest offer for each product. The approach is always the same. Number the rows within each film, with the best one first, and keep the rows with number 1:

```sql
create table screening (id int primary key, film text, hall text, sold int);
insert into screening values
  (1, 'Salt Road', 'Blue', 80),
  (2, 'Salt Road', 'Red', 45),
  (3, 'The Long Tide', 'Blue', 120),
  (4, 'The Long Tide', 'Blue', 110),
  (5, 'Night Ferry', 'Red', 30);

with ranked as (
  select film, hall, sold,
    row_number() over (partition by film order by sold desc, id) as place
  from screening
)
select film, hall, sold from ranked where place = 1 order by film;
```

```output
INSERT 5
 film          | hall | sold
---------------+------+------
 Night Ferry   | Red  | 30
 Salt Road     | Blue | 80
 The Long Tide | Blue | 120
```

You need the extra step, because window functions are worked out after `where`, so `where` can't use their result directly. The `id` at the end of the `order by` decides between two screenings that sold the same number.

There are three functions that number rows, and they differ when two rows are equal. In this game, Ben and Cleo have the same score:

```sql
create table score (player text, points int);
insert into score values ('Ana', 90), ('Ben', 80), ('Cleo', 80), ('Dan', 70);

select player, points,
  row_number() over (order by points desc, player) as row_number,
  rank() over (order by points desc) as rank,
  dense_rank() over (order by points desc) as dense_rank
from score
order by points desc, player;
```

```output
INSERT 4
 player | points | row_number | rank | dense_rank
--------+--------+------------+------+------------
 Ana    | 90     | 1          | 1    | 1
 Ben    | 80     | 2          | 2    | 2
 Cleo   | 80     | 3          | 2    | 2
 Dan    | 70     | 4          | 4    | 3
```

- `row_number` gives every row a number of its own, even when two are equal.
- `rank` gives equal rows the same number and then leaves a gap, as in sports: two second places, and no third.
- `dense_rank` gives equal rows the same number and leaves no gap.

When somebody asks for "the second highest score", ask what should happen if two players share first place. They usually mean `dense_rank`.

## Compared with the row before

`lag` looks at the previous row, and `lead` at the next one. If you put an order inside `over`, `sum` adds up the rows so far, which gives you a **running total**. For a cinema's daily sales, that looks like this:

```sql
create table day (date date, tickets int);
insert into day values ('2026-06-01', 200), ('2026-06-02', 150), ('2026-06-03', 240);

select date, tickets,
  tickets - lag(tickets) over (order by date) as change,
  sum(tickets) over (order by date) as so_far
from day
order by date;
```

```output
INSERT 3
 date       | tickets | change | so_far
------------+---------+--------+--------
 2026-06-01 | 200     | null   | 200
 2026-06-02 | 150     | -50    | 350
 2026-06-03 | 240     | 90     | 590
```

The first day has no day before it, so its change is `null`.

Watch out for equal values in a running total. By default, rows with the same value in `order by` count as one step. If two rows had the same date, both would show the total after both of them, which looks like a mistake in the data. To prevent it, add a column that makes the order unique, such as an id.

## Explain it

Answer out loud before you open the points: **what's the difference between a window function and GROUP BY?**

<details>
<summary>What a good answer covers</summary>

- `group by` turns each group into one row. A window function keeps every row and adds a value to it.
- `partition by` sets which rows are looked at together, and `order by` inside `over` sets their order.
- Typical uses: the best rows of each group, running totals, and a comparison with the previous row.
- `row_number`, `rank` and `dense_rank` differ in how they number equal rows.
- They're worked out after `where`, so filtering on one takes a subquery or a CTE.

</details>
