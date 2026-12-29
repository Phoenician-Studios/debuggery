> A **join** is an operation that combines rows of two tables into one result, matching them by a condition such as "the screening's `film_id` is the film's `id`".

In a well-designed database, each fact is stored in one place. A film's title is in the `film` table, and a screening only refers to the film by its id, in a column that's called a **foreign key**. If the title has to be corrected, there's one row to change. In return, many useful questions involve more than one table, so you'll write joins all the time.

A cinema wants a list of its screenings, with the title of the film, the hall and the number of tickets sold:

```sql
create table film (id int primary key, title text);
create table screening (id int primary key, film_id int references film, hall text, sold int);
insert into film values (1, 'Salt Road'), (2, 'The Long Tide'), (3, 'Night Ferry');
insert into screening values
  (10, 1, 'Blue', 80),
  (11, 1, 'Red', 45),
  (12, 2, 'Blue', 120);

select film.title, screening.hall, screening.sold
from film
join screening on screening.film_id = film.id
order by screening.id;
```

```output
INSERT 3
INSERT 3
 title         | hall | sold
---------------+------+------
 Salt Road     | Blue | 80
 Salt Road     | Red  | 45
 The Long Tide | Blue | 120
```

The result has one row for each pair that fits the condition after `on`. "Salt Road" has two screenings, so it appears twice. "Night Ferry" has none, so it doesn't appear at all. Always ask yourself about these two cases when you write a join: what happens to a row that matches several others, and what happens to one that matches none?

## Keep the rows without a match

`join` is short for `inner join`, which keeps only the pairs that match. A `left join` also keeps every row of the first table that has no match, and fills the columns of the second table with `null`, which means "no value".

Use it when a missing match is part of the answer. The first query lists every film with its halls, and the second one finds the films that nobody has scheduled yet:

```sql
create table film (id int primary key, title text);
create table screening (id int primary key, film_id int references film, hall text, sold int);
insert into film values (1, 'Salt Road'), (2, 'The Long Tide'), (3, 'Night Ferry');
insert into screening values
  (10, 1, 'Blue', 80),
  (11, 1, 'Red', 45),
  (12, 2, 'Blue', 120);

select film.title, screening.hall
from film
left join screening on screening.film_id = film.id
order by film.id, screening.id;

select film.title
from film
left join screening on screening.film_id = film.id
where screening.id is null;
```

```output
INSERT 3
INSERT 3
 title         | hall
---------------+------
 Salt Road     | Blue
 Salt Road     | Red
 The Long Tide | Blue
 Night Ferry   | null
 title
-------------
 Night Ferry
```

The second query is a pattern worth remembering. The left join keeps everything, and the condition then keeps only the rows whose screening is missing. This is called an **anti join**.

These are the kinds of join. In practice, you'll use the first two far more than the others:

| Join         | It keeps                                                        |
| ------------ | --------------------------------------------------------------- |
| `inner join` | Only pairs that match                                           |
| `left join`  | Every row on the left, with or without a match                  |
| `right join` | Every row on the right. People often swap the tables instead    |
| `full join`  | Every row of both                                               |
| `cross join` | Every row on the left with every row on the right, no condition |

## A condition in the wrong place

The cinema wants every film, together with its screenings in the red hall if it has any. The two queries differ only in where the condition on the hall is written:

```sql
create table film (id int primary key, title text);
create table screening (id int primary key, film_id int references film, hall text, sold int);
insert into film values (1, 'Salt Road'), (2, 'The Long Tide'), (3, 'Night Ferry');
insert into screening values
  (10, 1, 'Blue', 80),
  (11, 1, 'Red', 45),
  (12, 2, 'Blue', 120);

select film.title, screening.hall
from film
left join screening on screening.film_id = film.id
where screening.hall = 'Red'
order by film.id;

select film.title, screening.hall
from film
left join screening on screening.film_id = film.id and screening.hall = 'Red'
order by film.id;
```

```output
INSERT 3
INSERT 3
 title     | hall
-----------+------
 Salt Road | Red
 title         | hall
---------------+------
 Salt Road     | Red
 The Long Tide | null
 Night Ferry   | null
```

`on` decides what counts as a match, and `where` runs after the join and removes rows from the result. In the first query, the films without a red screening had `null` as their hall. `null` isn't equal to `'Red'`, so `where` removed them, and the `left join` became an inner one. So if a condition decides which rows of the second table count as a match, it belongs in `on`. A condition about the finished result, such as `screening.id is null` in the anti join above, belongs in `where`.

## Rows that multiply

A join can return more rows than either table has. If a film has 3 screenings and 4 reviews, and you join it to both tables at once, you get all 12 combinations. A sum over them counts each ticket four times.

Nothing warns you, because the query is valid and the number looks plausible. If a total goes up after you've added a join, look at the rows before they're added up. The solution is to add up each table by itself first, in a [subquery](/lessons/db-subqueries), and to join the totals.

## Explain it

Answer out loud before you open the points: **what's the difference between an inner join and a left join?**

<details>
<summary>What a good answer covers</summary>

- An inner join returns only the pairs that fit the condition.
- A left join returns those as well, plus every row of the left table without a match, with `null` in the other columns.
- Use a left join when a missing match is an answer too, such as films without screenings.
- A condition that decides what counts as a match belongs in `on`. In `where`, it removes the rows without a match again.
- One row can match several, so a join can return more rows than either table has.

</details>
