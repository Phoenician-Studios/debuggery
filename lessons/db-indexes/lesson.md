> An **index** is a separate structure that holds the values of one or more columns with a pointer from each entry to its row, so the database can find rows without reading the whole table. The default kind is a **B-tree**, which keeps the values sorted.

A missing index is one of the most common reasons why an application slows down as it grows. With a few hundred rows, nobody notices that a query reads the whole table. With a few million, the same query takes seconds, although no line of code has changed.

Without an index, a database finds a row the way you'd find a name in an unsorted pile of cards, by looking at every one. A B-tree is sorted and has only a few levels, so any value is a few steps away. That's O(log n) instead of O(n).

## Watch an index at work

`explain` shows how PostgreSQL plans to run a query. With `analyze`, it also runs the query and counts the rows. The other options in these examples hide the timings, which differ on every machine.

This table holds 20,000 made-up readers of a library, and the query looks for one of them by email, first without an index and then with one. (`generate_series(1, 20000)` gives the numbers from 1 to 20,000, one on each row, and `||` concatenates strings. `analyze reader` lets PostgreSQL collect statistics about the new table.)

```sql
create table reader (id int primary key, email text, city text);
insert into reader
select n, 'reader' || n || '@example.com', 'city ' || n % 50
from generate_series(1, 20000) as n;
analyze reader;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from reader where email = 'reader777@example.com';

create index on reader (email);

explain (analyze, costs off, timing off, summary off, buffers off)
select * from reader where email = 'reader777@example.com';
```

```output
INSERT 20000
 QUERY PLAN
---------------------------------------------------
 Seq Scan on reader (actual rows=1.00 loops=1)
   Filter: (email = 'reader777@example.com'::text)
   Rows Removed by Filter: 19999
 QUERY PLAN
------------------------------------------------------------------------
 Index Scan using reader_email_idx on reader (actual rows=1.00 loops=1)
   Index Cond: (email = 'reader777@example.com'::text)
   Index Searches: 1
```

`Seq Scan`, short for sequential scan, reads the whole table. Other databases call it a full table scan. Here, it read 20,000 rows and threw away all but one. The `Index Scan` went straight to the row.

You don't have to create every index yourself. The primary key has one, and so does every `unique` column. In PostgreSQL, a foreign key doesn't get one automatically, and people often don't know that. Since `where order_id = ?` is such a common question, check your foreign keys first when a page is slow.

## The order of the columns matters

An index on two or more columns is called a **composite index**. It's sorted by the first column, and by the second one within that, like a phone book that's sorted by surname and then by first name. Such a book helps you to find everybody called Lund, and hardly at all to find everybody called Ana.

This is known as the **leftmost prefix** rule: an index on `(a, b, c)` serves questions about `a`, about `a` and `b`, and about all three. (Since version 18, PostgreSQL can sometimes use an index without its first column, if that column has only a few different values.)

The next table records visits to 200 museums, with an index on the museum and the day. The first query asks for one museum's visits since September, and the second one asks for the museum in a slightly different way:

```sql
create table visit (id int primary key, museum int, day date);
insert into visit
select n, n % 200, date '2026-01-01' + n % 300
from generate_series(1, 30000) as n;
create index visit_museum_day on visit (museum, day);
vacuum analyze visit;

explain (costs off)
select day from visit where museum = 7 and day >= '2026-09-01' order by day;

explain (costs off)
select id from visit where museum + 0 = 7;
```

```output
INSERT 30000
 QUERY PLAN
--------------------------------------------------------------
 Index Only Scan using visit_museum_day on visit
   Index Cond: ((museum = 7) AND (day >= '2026-09-01'::date))
 QUERY PLAN
------------------------------
 Seq Scan on visit
   Filter: ((museum + 0) = 7)
```

The first query needed no sorting, because the index already holds each museum's days in order. It didn't even read the table, because every column that it asks for is in the index. An index like that is called a **covering index** for the query. (PostgreSQL still has to look at the table for rows that changed since `vacuum` last went over them. It runs by itself every now and then.)

The second query is about the same column, and it can't use the index. The index is sorted by `museum`, not by `museum + 0`, and the database doesn't recognize that the two have the same order. Nobody writes `+ 0`, of course, but the same happens with `lower(email) = ...` and `cast(created_at as date) = ...`. Compare the plain column with a value or a range, or create an index on the expression itself.

## Clustered and nonclustered

In MySQL's InnoDB, the table itself is a B-tree, sorted by the primary key. That's called a **clustered index**, and a table can have only one, because its rows can be in only one order. Every other index leads to the primary key, and a second lookup finds the row. In SQL Server, you can choose which index is clustered.

PostgreSQL has no clustered indexes in this sense. It keeps the rows in no particular order, and all of its indexes point to them, including the one for the primary key.

## What an index costs

- **Writes get slower.** Every insert has to add to every index, and so do many updates. A table with twelve indexes is slow to write to, so remove the ones that no query uses. Each one takes disk space, too.
- **It only helps when it's selective,** which means that it leaves a small share of the rows. For `where is_active = true`, when nearly every row is active, reading the whole table is quicker. PostgreSQL will do that and ignore your index.
- **Creating one can stop your application.** The plain command blocks all writes to the table until it's finished. On a busy table, use `create index concurrently`.

When you choose the columns, put the ones that you compare with `=` first, and the one that you use for a range or for sorting last. The database can then go to the matching entries and read them in order. If a query looks for one customer's orders by date, an index on `(customer_id, created_at)` fits. The other way around, it would have to go through the dates of every customer.

Then check with `explain` that the index is used, on a table with a realistic amount of data. The lesson on [query plans](/lessons/db-query-plans) shows how to read the answer.

## Explain it

Answer out loud before you open the points: **a query filters by `customer_id` and sorts by `created_at`. Which index would you add, and what does it cost?**

<details>
<summary>What a good answer covers</summary>

- One index on `(customer_id, created_at)`, with the column compared by `=` first.
- The database goes to that customer's entries, and they're already sorted by date, so there's no sort step.
- The other way around, it would have to walk through every customer's dates.
- The cost is disk space and slower writes, because each insert and many updates have to change the index too.
- Check with `explain` that it's used, on data the size of production's.

</details>
