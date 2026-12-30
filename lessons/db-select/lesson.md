> A **relational database** is a database that keeps data in tables, made of rows and columns. **`SELECT`** is the SQL statement that reads from them, and its result is a table as well.

Many applications keep their data in a relational database, and SQL is how you talk to it. You'll need it well beyond the code that you write: to check whether a customer's order was really saved, to find the row that a bug report is about, or to answer a question from a colleague in marketing.

SQL is **declarative**, which means that you describe the rows you want, and the database determines how to find them. That makes simple queries easy to read, and it hides a few surprises. This lesson covers the ones that people run into first.

A film festival keeps its films in a table with a title, a country and a length. The query asks for the films shorter than two hours, with the longest first:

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

Read it in this order: take the rows from `film`, keep those `where` the length is under 120 minutes, and `order by` length (`desc` is short for descending). `select` says which columns to show.

`select *` shows every column, which is handy while you're looking around. In a program, name the columns. Otherwise, a column that somebody adds next year is sent along as well, whether it's large, private or simply unexpected.

## Conditions

| Condition                      | It keeps rows where                                          |
| ------------------------------ | ------------------------------------------------------------ |
| `country = 'Japan'`            | The country is Japan. One `=`, and single quotes             |
| `country <> 'Japan'`           | The country is something else                                |
| `minutes between 90 and 100`   | The length is from 90 to 100, both included                  |
| `country in ('Peru', 'Japan')` | The country is one of these                                  |
| `title like 'Night%'`          | The title starts with Night. `%` matches any text, even none |

You can combine conditions with `and`, `or` and `not`. Be careful when you mix the first two, because `and` has higher **precedence** than `or`: it's applied first, just as multiplication comes before addition. Somebody wants the films from Iceland or Japan that are shorter than 100 minutes, and writes it in two ways:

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

The first query kept every film from Iceland, however long it is, because the length was only checked for the ones from Japan. When you mix `and` with `or`, always add the parentheses, even where you don't need them. The next reader then doesn't have to know the rule.

## Rows have no order until you ask for one

Without `order by`, the database may return the rows in any order. Often it's the order in which they were saved, so a program that relies on it works for months. Then a row is updated, or the database chooses a different way to read the table, and the order changes. If it matters, ask for it.

`limit` cuts the result off after a number of rows. In a program, use it together with `order by`, because otherwise you can't know which rows you get. Here are the two longest films:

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

The `id` at the end decides between films of the same length. Without it, the order of two such films isn't fixed, and one of them could appear on both the first and the second page of a list, while the other appears on neither.

## The order in which it's evaluated

You write `select` first, but logically the database works in another order: `from`, `where`, `group by`, `having`, `select`, `order by`, `limit`. It may do the work differently inside, as long as the result is the same.

That order explains an error that puzzles many beginners. Both queries below give the length in hours a name with `as`, which is called an **alias**, and only the second one may use it:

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

`select` creates the alias `hours`. `where` comes before it, so it doesn't know the name yet, while `order by` comes after it. To filter by the rounded hours, repeat the calculation in `where`. If you mean every film longer than two hours, write `minutes > 120` instead. It also finds one of 121 minutes, which rounds to 2.0, and the database can use an [index](/lessons/db-indexes) on `minutes` for it.

The same order explains the difference between `where` and `having`. `where` filters rows before they're grouped, and `having` filters the groups. The lesson on [grouping](/lessons/db-group-by) shows both.

## Explain it

Answer out loud before you open the points: **in which order is a SELECT statement evaluated, and why does it matter?**

<details>
<summary>What a good answer covers</summary>

- `from` and joins, `where`, `group by`, `having`, `select`, `order by`, `limit`.
- That's the logical order. The database may do the work differently, as long as the result is the same.
- An alias given in `select` can be used in `order by`, but not in `where`.
- `where` filters rows before they're grouped, and `having` filters the groups.
- Without `order by`, no order is promised, so `limit` alone returns arbitrary rows.

</details>
