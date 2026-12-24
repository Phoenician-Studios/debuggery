> A **relational database** keeps data in tables, made of rows and columns. **`SELECT`** is the SQL statement that reads from them, and its result is a table as well.

SQL is **declarative**: you describe the rows you want, and the database works out how to find them. This table holds the films of a small festival.

```sql
create table film (id int primary key, title text, country text, minutes int);
insert into film values
  (1, 'Salt Road', 'Peru', 94),
  (2, 'The Long Tide', 'Iceland', 131),
  (3, 'Paper Moon Bakery', 'Japan', 88),
  (4, 'Night Ferry', 'Iceland', 102);

select title, minutes
from film
where minutes < 120
order by minutes desc;
```

```output
INSERT 4
 title             | minutes
-------------------+---------
 Night Ferry       | 102
 Salt Road         | 94
 Paper Moon Bakery | 88
```

Read it in this order: take the rows from `film`, keep those `where` the film is shorter than two hours, and `order by` length, longest first (`desc`, for descending). `select` says which columns to show.

`select *` shows every column. It's handy while you look around. In a program, name the columns, because a column that's added later would otherwise be sent as well.

## Conditions

| Condition                      | It keeps rows where                              |
| ------------------------------ | ------------------------------------------------ |
| `country = 'Japan'`            | The country is Japan. One `=`, and single quotes |
| `country <> 'Japan'`           | The country is something else                    |
| `minutes between 90 and 100`   | The length is from 90 to 100, both included      |
| `country in ('Peru', 'Japan')` | The country is one of these                      |
| `title like 'Night%'`          | The title starts with Night. `%` is any text     |

Combine them with `and`, `or` and `not`. `and` binds more tightly than `or`, so use parentheses when you mix the two.

```sql
create table film (id int primary key, title text, country text, minutes int);
insert into film values
  (1, 'Salt Road', 'Peru', 94),
  (2, 'The Long Tide', 'Iceland', 131),
  (3, 'Paper Moon Bakery', 'Japan', 88),
  (4, 'Night Ferry', 'Iceland', 102);

select title from film
where country = 'Iceland' or country = 'Japan' and minutes < 100;

select title from film
where (country = 'Iceland' or country = 'Japan') and minutes < 100;
```

```output
INSERT 4
 title
-------------------
 The Long Tide
 Paper Moon Bakery
 Night Ferry
 title
-------------------
 Paper Moon Bakery
```

The first query keeps every film from Iceland, however long it is.

## Order isn't free

Without `order by`, the database may return rows in any order. Often it's the order they were saved in, until one day it isn't. If the order matters, ask for it.

`limit` cuts the result off after a number of rows. It only makes sense together with `order by`, because otherwise you don't know which rows you get.

```sql
create table film (id int primary key, title text, country text, minutes int);
insert into film values
  (1, 'Salt Road', 'Peru', 94),
  (2, 'The Long Tide', 'Iceland', 131),
  (3, 'Paper Moon Bakery', 'Japan', 88),
  (4, 'Night Ferry', 'Iceland', 102);

select title, minutes from film order by minutes desc, id limit 2;
```

```output
INSERT 4
 title         | minutes
---------------+---------
 The Long Tide | 131
 Night Ferry   | 102
```

The `id` at the end decides between films of the same length. Without it, two of them could change places between one page of results and the next.

## The order in which it's worked out

You write `select` first, but the database works in another order: `from`, `where`, `group by`, `having`, `select`, `order by`, `limit`. That explains an error that puzzles many beginners.

```sql
create table film (id int primary key, title text, country text, minutes int);
insert into film values
  (1, 'Salt Road', 'Peru', 94),
  (2, 'The Long Tide', 'Iceland', 131),
  (3, 'Paper Moon Bakery', 'Japan', 88),
  (4, 'Night Ferry', 'Iceland', 102);

select title, round(minutes / 60.0, 1) as hours from film where hours > 2;
select title, round(minutes / 60.0, 1) as hours from film order by hours desc limit 2;
```

```output
INSERT 4
ERROR: column "hours" does not exist
 title         | hours
---------------+-------
 The Long Tide | 2.2
 Night Ferry   | 1.7
```

The name `hours` is made in `select`, so `where` doesn't know it yet, and `order by` does. In `where`, repeat the calculation.

## Explain it

Answer out loud before you open the points: **in which order is a SELECT statement worked out, and why does it matter?**

<details>
<summary>What a good answer covers</summary>

- `from` and joins, `where`, `group by`, `having`, `select`, `order by`, `limit`.
- That's the logical order. The database may do the work differently, as long as the result is the same.
- A name given in `select` can be used in `order by`, but not in `where`.
- `where` filters rows before they're grouped, and `having` filters the groups.
- Without `order by`, no order is promised, so `limit` alone returns arbitrary rows.

</details>
