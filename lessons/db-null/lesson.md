> **`NULL`** marks a value that is missing or unknown. It's different from 0 and from an empty text, and if you compare anything with it, the result is neither true nor false, but `NULL`.

Real data has gaps. A customer didn't give a phone number, a film hasn't been rated yet, a parcel hasn't arrived. `NULL` lets a table say so honestly, and it also causes some of the quietest bugs in SQL: the query runs, there's no error, and a few rows are missing from the result.

It helps to read `NULL` as "I don't know". Is an unknown number equal to 5? You don't know. Are two unknown numbers equal to each other? You don't know that either. The database answers in the same way:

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

All four answers in the first line are `NULL`. A question in SQL therefore has three possible answers, true, false and unknown, which is called **three-valued logic**. To find out whether a value is missing, write `is null` or `is not null`. `is distinct from` compares two values and treats `NULL` like an ordinary one, so it always answers true or false.

## The rows that disappear

`where` keeps a row only if its condition is true, and unknown isn't true. A cinema has three films, and nobody has entered an age limit for one of them. It asks for the films with a limit of 16, and then for all the others:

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

You'd expect the first two queries to cover every film between them, and "The Long Tide" is in neither. Is its limit something other than 16? The database doesn't know, so it leaves the film out. Whenever a column can be `NULL` and you write `<>`, decide what should happen to those rows, and say it as the third query does.

## NOT IN and one missing value

This one is a classic, in interviews and in production. The cinema looks for the films that have no screening. One of the screenings has no film yet, so its `film_id` is `NULL`:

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

"Night Ferry" has no screening, so both queries should find it, and the first one finds nothing. `2 not in (1, null)` means `2 <> 1 and 2 <> null`. The second half is unknown, so the whole condition can never be true, for any film. A query like this can work for years, and then return an empty list because somebody saved a single row without a value.

`not exists` only asks whether there's a matching row, so it has no such problem. Prefer it to `not in` with a subquery.

## Prevent it where you can

If a column always has a value, declare it `not null`. The database then refuses a row without one, and whoever reads the table knows what to expect.

Where a value really can be missing, use `NULL`. Don't write 0, `-1` or an empty text in its place, because those look like real values and end up in an average. Aggregates such as `avg` and `sum` skip `NULL`, and only `count(*)` counts every row.

When you need a default as you read, write `coalesce(age_limit, 0)`. It returns the first of its arguments that isn't `NULL`.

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
