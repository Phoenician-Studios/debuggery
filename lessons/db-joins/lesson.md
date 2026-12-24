> A **join** combines rows of two tables into one result, matching them by a condition such as "the screening's `film_id` is the film's `id`".

Each fact is stored in one place. The film's title is in `film`, and a screening only says which film it shows, with a number. A join brings them together again when you need both.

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

For each pair that fits the condition after `on`, there's one row. "Salt Road" has two screenings, so it shows up twice. "Night Ferry" has none, so it doesn't show up at all.

## Keep the ones without a match

`join` is short for `inner join`, which keeps only matching pairs. A `left join` keeps every row of the first table. Where there's no match, the columns of the second table are `null`, which means "no value".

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

The second query is a useful trick: keep everything, and then keep only what has no match. It finds the films that nobody has scheduled yet. This is called an **anti join**.

| Join         | It keeps                                                        |
| ------------ | --------------------------------------------------------------- |
| `inner join` | Only pairs that match                                           |
| `left join`  | Every row on the left, with or without a match                  |
| `right join` | Every row on the right. Most people swap the tables instead     |
| `full join`  | Every row of both                                               |
| `cross join` | Every row on the left with every row on the right, no condition |

## A condition in the wrong place

You want every film, with its screenings in the red hall if it has any. Where you put the condition on the hall changes the answer.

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

`on` decides what counts as a match. `where` runs after the join and removes rows from the result. In the first query, films without a red screening have `null` as their hall, `null` isn't equal to `'Red'`, and they're gone. The `left join` has turned into an inner one.

## Rows that multiply

Joining one film to two other tables at once can multiply rows: 3 screenings and 4 reviews make 12 pairs. A sum over them counts everything several times. If a total looks too high after you've added a join, look at the rows before they're added up. The way out is to add up each table by itself first, in a [subquery](/#/lessons/db-subqueries).

## Explain it

Answer out loud before you open the points: **what's the difference between an inner join and a left join?**

<details>
<summary>What a good answer covers</summary>

- An inner join returns only the pairs that fit the condition.
- A left join returns those as well, plus every row of the left table without a match, with `null` in the other columns.
- Use a left join when a missing match is an answer too, such as films without screenings.
- A condition on the right table belongs in `on`. In `where` it removes the unmatched rows again.
- One row can match several, so a join can return more rows than either table has.

</details>
