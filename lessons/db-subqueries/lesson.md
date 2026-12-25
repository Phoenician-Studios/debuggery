> A **subquery** is a query inside another query. A **common table expression** (CTE) is a subquery with a name, written before the main query with `WITH`.

Some questions take two steps. To find out which screenings sold more than average, you need the average first, and then you can compare. You could send two queries and do the comparison in your program, but then the data can change between them, and the rows make the trip to your program for nothing. A subquery does both steps in one statement:

```sql
create table film (id int primary key, title text);
create table screening (id int primary key, film_id int references film, hall text, sold int);
insert into film values (1, 'Salt Road'), (2, 'The Long Tide'), (3, 'Night Ferry');
insert into screening values
  (10, 1, 'Blue', 80),
  (11, 1, 'Red', 45),
  (12, 2, 'Blue', 120);

select id, sold from screening
where sold > (select avg(sold) from screening);
```

```output
INSERT 3
INSERT 3
 id | sold
----+------
 12 | 120
```

The inner query returns a single value, 81.7, so it can stand wherever a value can. `where sold > avg(sold)` isn't allowed, because `where` looks at one row at a time, and an average needs all of them.

## Check whether a match exists

The cinema wants the films that had at least one screening with more than 40 tickets sold. It doesn't need to know which screening, or how many there were. `exists` asks exactly that: it's true if the subquery finds at least one row.

```sql
create table film (id int primary key, title text);
create table screening (id int primary key, film_id int references film, hall text, sold int);
insert into film values (1, 'Salt Road'), (2, 'The Long Tide'), (3, 'Night Ferry');
insert into screening values
  (10, 1, 'Blue', 80),
  (11, 1, 'Red', 45),
  (12, 2, 'Blue', 120);

select title from film
where exists (
  select from screening where screening.film_id = film.id and screening.sold > 40
);
```

```output
INSERT 3
INSERT 3
 title
---------------
 Salt Road
 The Long Tide
```

The subquery uses a column of the outer query, `film.id`, so it's called a **correlated subquery**. You can read it as a question that's asked for each film.

A join would have returned "Salt Road" twice, because two of its screenings fit. People often repair that with `distinct`, which makes the database produce the duplicates and then remove them. With `exists`, there are none, and the database can stop at the first match.

## Give the steps names

As a query grows, subqueries inside subqueries become difficult to follow, because you have to read them from the inside out. A CTE lets you write the steps in the order you think of them, and give each one a name that says what it holds.

The cinema wants the number of tickets for each film, and then the average over the films that were shown. In both queries, the tickets have to be added up for each film first, and that step is called `tickets`:

```sql
create table film (id int primary key, title text);
create table screening (id int primary key, film_id int references film, hall text, sold int);
insert into film values (1, 'Salt Road'), (2, 'The Long Tide'), (3, 'Night Ferry');
insert into screening values
  (10, 1, 'Blue', 80),
  (11, 1, 'Red', 45),
  (12, 2, 'Blue', 120);

with tickets as (
  select film_id, sum(sold) as total
  from screening
  group by film_id
)
select film.title, coalesce(tickets.total, 0) as total
from film
left join tickets on tickets.film_id = film.id
order by film.id;

with tickets as (
  select film_id, sum(sold) as total from screening group by film_id
)
select round(avg(total), 1) as average from tickets;
```

```output
INSERT 3
INSERT 3
 title         | total
---------------+-------
 Salt Road     | 125
 The Long Tide | 120
 Night Ferry   | 0
 average
---------
 122.5
```

This also solves the problem of a [join that multiplies rows](/#/lessons/db-joins): add up each table in a CTE of its own, and join the totals.

A CTE exists only for the statement that it belongs to, and nothing is stored. If several queries need the same step, create a **view**, which is a query that the database saves under a name. If a step is expensive and you need its result more than once, a temporary table keeps the rows until your connection ends.

People sometimes avoid CTEs because they've heard that they're slow. In PostgreSQL, that's no longer true for most of them. Since version 12, a CTE that's used once becomes part of the main query when it's planned. One that's used several times is worked out once and kept.

CTEs can do one thing that an ordinary subquery can't. With `with recursive`, a CTE can refer to itself, which lets you follow a tree of unknown depth, such as folders inside folders, or an employee's managers up to the top.

## Which one to use

- **To compare with a single value,** use a subquery in `where`.
- **To know whether there's a match,** use `exists` or `not exists`.
- **To show columns from both tables,** use a join.
- **For several steps,** use a CTE for each.

## Explain it

Answer out loud before you open the points: **what is a CTE, and when would you use one?**

<details>
<summary>What a good answer covers</summary>

- A named query, written with `with` before the main one, that exists for that statement only.
- It splits a long query into steps that can be read from top to bottom, and checked one by one.
- It can be used more than once in the statement.
- With `with recursive`, it can follow a tree, such as folders inside folders.
- It isn't a table: nothing is stored after the statement. For that there are views and temporary tables.

</details>
