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

The inner query returns a single value, 81.7, so it can stand wherever a value can. A subquery like that is called a **scalar subquery**. `where sold > avg(sold)` isn't allowed, because `where` looks at one row at a time, and an average needs all of them.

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

This also solves the problem of a [join that multiplies rows](/lessons/db-joins): add up each table in a CTE of its own, and join the totals.

A CTE exists only for the statement that it belongs to, and nothing is stored. If a step is expensive and you need its result more than once, a temporary table keeps the rows until your connection ends.

People sometimes avoid CTEs because they've heard that they're slow. In PostgreSQL, the reason is gone since version 12: a CTE that's used once becomes part of the main query when it's planned. The exceptions are a CTE that's recursive, one that changes rows, and one that calls a volatile function, which can return a different result on every call, as `random()` does. A CTE that's used several times is evaluated once and kept.

CTEs can do one thing that an ordinary subquery can't. With `with recursive`, a CTE can refer to itself, which lets you [follow a tree of unknown depth](/lessons/db-self-joins), such as folders inside folders, or an employee's managers up to the top.

## Save a query as a view

A **view** is a query that the database saves under a name. You use it like a table. The cinema needs the tickets for each film in several places, so it saves that step. The same question is asked twice here, before and after a new screening:

```sql
create table film (id int primary key, title text);
create table screening (id int primary key, film_id int references film, hall text, sold int);
insert into film values (1, 'Salt Road'), (2, 'The Long Tide'), (3, 'Night Ferry');
insert into screening values
  (10, 1, 'Blue', 80),
  (11, 1, 'Red', 45),
  (12, 2, 'Blue', 90);

create view film_tickets as
select film.id, film.title, coalesce(sum(screening.sold), 0) as total
from film
left join screening on screening.film_id = film.id
group by film.id;

select title, total from film_tickets where total > 100 order by title;

insert into screening values (13, 3, 'Red', 110);
select title, total from film_tickets where total > 100 order by title;
```

```output
INSERT 3
INSERT 3
 title     | total
-----------+-------
 Salt Road | 125
INSERT 1
 title       | total
-------------+-------
 Night Ferry | 110
 Salt Road   | 125
```

A view doesn't store any rows. The database runs its query each time, so the new screening counts right away. For the same reason, a view doesn't make a slow query any faster.

A **materialized view** does store the rows. It's quick to read, and it shows the data as it was at the last `refresh materialized view`. That's fine for a report that can be an hour old, and wrong for the number of seats that are left.

## Which one to use

- **To compare with a single value,** use a subquery in `where`.
- **To know whether there's a match,** use `exists` or `not exists`.
- **To show columns from both tables,** use a join.
- **For several steps,** use a CTE for each.
- **For a step that many queries need,** use a view.

## Explain it

Answer out loud before you open the points: **what is a CTE, and when would you use one?**

<details>
<summary>What a good answer covers</summary>

- A named query, written with `with` before the main one, that exists for that statement only.
- It splits a long query into steps that can be read from top to bottom, and checked one by one.
- It can be used more than once in the statement.
- With `with recursive`, it can follow a tree, such as folders inside folders.
- Nothing is stored after the statement. To use the same step in several queries, save it as a view.

</details>
