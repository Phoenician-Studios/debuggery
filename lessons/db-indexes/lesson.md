> An **index** is a separate structure that holds the values of one or more columns with a pointer from each entry to its row, so the database can find rows without reading the whole table. The default kind is a **B-tree**, which keeps the values sorted.

Without one, a database finds a row the way you'd find a name in an unsorted pile of cards: it looks at every one. A B-tree is sorted and shallow, so any value is only a few steps away, O(log n) in place of O(n).

`explain` shows how PostgreSQL plans to run a query. With `analyze` it also runs it and counts the rows. The options in the examples hide the timings, which differ on every machine.

The example first makes a table with 20,000 made-up readers. `generate_series(1, 20000)` gives the numbers from 1 to 20,000, one on each row, and `||` joins text. `analyze reader` lets PostgreSQL count what's in the new table.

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

`Seq Scan`, short for sequential scan, reads the whole table. Other databases call it a full table scan. Here it threw away 19,999 rows to return one. `Index Scan` went straight there.

The primary key already has an index, and so does every `unique` column. A foreign key doesn't get one by itself in PostgreSQL. That's a common reason for a slow page, because `where order_id = ?` is such a common question.

## The order of the columns matters

An index on two or more columns is called a composite index. With two, it's sorted by the first, and by the second within that, like a phone book sorted by surname and then first name. It's a great help for finding a surname and very little for finding everyone called Ana. This is the **leftmost prefix** rule: an index on `(a, b, c)` serves questions about `a`, about `a` and `b`, and about all three. Since version 18, PostgreSQL can sometimes use one without its first column, if that column has only a few different values.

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

The first query needed no sorting, because the index already holds each museum's days in order. It didn't even read the table, because every column it asked for is in the index. An index like that is a **covering index** for the query. (PostgreSQL still has to look at the table for rows that `vacuum` hasn't been over since they changed. It runs by itself every now and then.)

The second query is about the same column and can't use the index. It's sorted by `museum`, not by `museum + 0`. The same happens with `lower(email) = ...` or `cast(created_at as date) = ...`. Compare the plain column with a value or a range, or make an index on the expression itself.

## Clustered and nonclustered

In MySQL's InnoDB, the table itself is a B-tree sorted by the primary key. That's a **clustered index**, and a table can have only one, since the rows can be in only one order. Every other index leads to the primary key, and a second lookup finds the row. SQL Server lets you choose which index is clustered.

PostgreSQL has no clustered indexes in this sense. Rows are kept in no particular order, and all its indexes point to them, the primary key's too.

## What an index costs

- Every insert has to add to every index, and so do many updates. A table with twelve of them is slow to write to.
- An index helps when it's selective, which means that it leaves only a small share of the rows. For `where is_active = true`, when nearly every row is active, reading the whole table is quicker, and PostgreSQL will do that and ignore your index.
- On a busy table, use `create index concurrently`. The plain version stops all writes to the table until it's finished.

Put the columns you compare with `=` first and the one you use for a range or for sorting last. Then check with `explain` that it's used.

## Explain it

Answer out loud before you open the points: **a query filters by `customer_id` and sorts by `created_at`. Which index would you add, and what does it cost?**

<details>
<summary>What a good answer covers</summary>

- One index on `(customer_id, created_at)`, with the column compared by `=` first.
- The database goes to that customer's entries, and they're already sorted by date, so there's no sort step.
- The other way round, it would have to walk through every customer's dates.
- The cost is disk space and slower writes, because each insert and many updates have to change the index too.
- Check with `explain` that it's used, on data the size of production's.

</details>
