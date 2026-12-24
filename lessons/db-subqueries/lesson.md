> A **subquery** is a query inside another query. A **common table expression** (CTE) is a subquery with a name, written before the main query with `WITH`.

Some questions take two steps. Which screenings sold more than average? You need the average first, and then the comparison.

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

The inner query returns one value, 81.7, so it can stand wherever a value can. `where sold > avg(sold)` isn't allowed, because `where` looks at one row at a time.

## Is there one?

`exists` is true if the subquery finds at least one row. The subquery here uses a column of the outer query, `film.id`, so it's called **correlated**.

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

A join would return "Salt Road" twice, because two of its screenings fit. When you only want to know whether something exists, ask exactly that. The database can stop at the first match.

## Give the steps names

This finds the average number of tickets for a film, over all its screenings. The tickets have to be added up for each film first. A CTE lets you write the two steps in the order you think of them.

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

A CTE exists only for its one statement. It also solves the problem of a join that multiplies rows: add up each table in a CTE of its own, and join the totals.

Is it slower than a subquery? In PostgreSQL usually not. Since version 12, a CTE that's used once becomes part of the main query when it's planned. One that's used several times is worked out once and kept.

## Which one to use

- A single value to compare with: a subquery in `where`.
- Whether there's a match: `exists`, or `not exists`.
- Columns from both tables: a join.
- Several steps: CTEs, each with a name that says what it holds.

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
