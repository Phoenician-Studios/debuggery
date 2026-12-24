> **`NULL`** marks a value that is missing or unknown. It isn't 0 and it isn't an empty text, and comparing anything with it gives neither true nor false, but `NULL`.

Think of it as "I don't know". Is an unknown number equal to 5? You don't know. Are two unknown numbers equal to each other? You don't know that either.

```sql
select 5 = null as equal, 5 <> null as different, null = null as both_null, 5 + null as sum;
select null is null as is_null, 5 is distinct from null as is_different;
```

```output
 equal | different | both_null | sum
-------+-----------+-----------+------
 null  | null      | null      | null
 is_null | is_different
---------+--------------
 t       | t
```

All four answers in the first line are `NULL`. So SQL has three answers to a question, true, false and unknown, which is called **three-valued logic**. To ask whether something is missing, write `is null` or `is not null`. `is distinct from` compares two values and treats `NULL` like an ordinary one.

## The rows that disappear

`where` keeps a row only if its condition is true. Unknown isn't true.

```sql
create table film (title text, age_limit int);
insert into film values ('Salt Road', 12), ('Night Ferry', 16), ('The Long Tide', null);

select title from film where age_limit = 16;
select title from film where age_limit <> 16;
select title from film where age_limit <> 16 or age_limit is null;
```

```output
INSERT 3
 title
-------------
 Night Ferry
 title
-----------
 Salt Road
 title
---------------
 Salt Road
 The Long Tide
```

Together, the first two look as if they must cover every film. "The Long Tide" is in neither. Whenever a column can be `NULL` and you write `<>`, decide what should happen to those rows.

## NOT IN and one missing value

This one is a classic, in interviews and in production.

```sql
create table film (id int, title text);
create table screening (film_id int);
insert into film values (1, 'Salt Road'), (2, 'Night Ferry');
insert into screening values (1), (null);

select title from film where id not in (select film_id from screening);
select title from film
where not exists (select from screening where screening.film_id = film.id);
```

```output
INSERT 2
INSERT 2
 title
-------
 title
-------------
 Night Ferry
```

The first query should find "Night Ferry", and it finds nothing. `2 not in (1, null)` means `2 <> 1 and 2 <> null`. The second half is unknown, so the whole condition can never be true. `not exists` only asks whether there is a matching row, so it works.

## Keep it out where you can

A column that always has a value should say so, with `not null`. Then none of this can happen, and the next reader knows it as well. Use `NULL` for values that really can be missing, and not 0, `-1` or an empty text, which look like real values and end up in an average.

`coalesce(age_limit, 0)` puts a default in its place when you read. It returns the first of its arguments that isn't `NULL`.

## Explain it

Answer out loud before you open the points: **why does WHERE x = NULL never find anything?**

<details>
<summary>What a good answer covers</summary>

- `NULL` means unknown, so comparing with it gives unknown, not true. `where` keeps only what's true.
- `is null` and `is not null` are the way to ask.
- `x <> 5` leaves out rows where `x` is `NULL`, too.
- `not in` with a `NULL` in the list returns no rows. `not exists` doesn't have that problem.
- Aggregates skip `NULL`, except `count(*)`.

</details>
