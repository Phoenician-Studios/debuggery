> A **query plan** is the list of steps a database chooses to answer a query: how it reads each table, in what order, and how it joins them.

SQL says what you want, and the database decides how to get it. When a query is slow, the SQL alone can't tell you why, because two queries that look alike can be run in completely different ways. The plan shows you what the database really did, so you can stop guessing which index might help.

To see it, put `explain analyze` in front of the query. This example has 1,000 authors with 20 books each, and asks for the books of one author:

```sql
create table author (id int primary key, name text);
create table book (id int primary key, author_id int references author, title text);
insert into author select n, 'author ' || n from generate_series(1, 1000) as n;
insert into book select n, n % 1000 + 1, 'book ' || n from generate_series(1, 20000) as n;
analyze author, book;

explain (analyze, costs off, timing off, summary off, buffers off)
select book.title from author join book on book.author_id = author.id
where author.name = 'author 42';
```

```output
INSERT 1000
INSERT 20000
 QUERY PLAN
-----------------------------------------------------------
 Hash Join (actual rows=20.00 loops=1)
   Hash Cond: (book.author_id = author.id)
   ->  Seq Scan on book (actual rows=20000.00 loops=1)
   ->  Hash (actual rows=1.00 loops=1)
         Buckets: 1024  Batches: 1  Memory Usage: 9kB
         ->  Seq Scan on author (actual rows=1.00 loops=1)
               Filter: (name = 'author 42'::text)
               Rows Removed by Filter: 999
```

The output is a tree, in which each step gets its rows from the steps that are indented below it. So read it from the inside out:

1. It read all 1,000 authors and kept one.
2. It put that author in a hash table, which works like a `Map`.
3. It read all 20,000 books and looked up the author of each one in the hash table. Twenty of them matched. This way of joining is called a **hash join**.

Steps 1 and 3 did a lot of work for very little. That's the first thing to look for: a step that handles far more rows than it passes on.

## The same query with an index

Now the same tables get an index on the author's name, and one on the column that connects each book to its author:

```sql
create table author (id int primary key, name text);
create table book (id int primary key, author_id int references author, title text);
insert into author select n, 'author ' || n from generate_series(1, 1000) as n;
insert into book select n, n % 1000 + 1, 'book ' || n from generate_series(1, 20000) as n;
create index on author (name);
create index on book (author_id);
analyze author, book;

explain (analyze, costs off, timing off, summary off, buffers off)
select book.title from author join book on book.author_id = author.id
where author.name = 'author 42';
```

```output
INSERT 1000
INSERT 20000
 QUERY PLAN
---------------------------------------------------------------------------------
 Nested Loop (actual rows=20.00 loops=1)
   ->  Index Scan using author_name_idx on author (actual rows=1.00 loops=1)
         Index Cond: (name = 'author 42'::text)
         Index Searches: 1
   ->  Bitmap Heap Scan on book (actual rows=20.00 loops=1)
         Recheck Cond: (author.id = author_id)
         Heap Blocks: exact=20
         ->  Bitmap Index Scan on book_author_id_idx (actual rows=20.00 loops=1)
               Index Cond: (author_id = author.id)
               Index Searches: 1
```

The database now finds the author first, and then that author's books. It touches 21 rows, where it read 21,000 before. The two `Bitmap` steps belong together: the lower one collects from the index where the matching rows are, and the upper one fetches them.

A `Nested Loop` runs its second step once for each row of the first. For a single author, that's ideal. For 100,000 of them, a hash join is better, so neither is good or bad by itself. The third kind is a **merge join**, which walks through two inputs side by side, both sorted by the same column.

`loops=` tells you how often a step ran, and `rows=` is the average for each run. If a step says `rows=20 loops=5000`, it handled 100,000 rows.

## When the estimate is wrong

The **planner**, which other databases call the query optimizer, estimates what each plan that it considers would cost, and takes the cheapest. For that, it has to estimate how many rows each step will return, which is called the **cardinality**. It bases the estimate on statistics that it keeps about every table.

If you run `explain analyze` without the option `costs off`, it shows the estimate next to the actual number. When the planner expected 10 rows and got 400,000, it chose its plan for a situation that didn't exist. There are two common reasons:

- **The statistics are out of date,** often after a big import. Run `analyze` on the table.
- **Two columns are related,** such as the city and the country. The planner treats them as independent and estimates too low. `create statistics` tells PostgreSQL to look at them together.

## A way to go about it

1. **Reproduce the slowness.** Use the real values, on data the size of production's. A table with fifty rows is fast whatever you do.
2. **Run it with `explain analyze`.** Be careful with an `update` or a `delete`, because `analyze` really runs the statement. Put it between `begin` and `rollback`.
3. **Look for the step that does too much:** many rows read and few passed on, or an estimate that's far off. Either an index is missing, or the query is written so that it [can't use the one that's there](/lessons/db-indexes).
4. **Change one thing, and look at the plan again.** If you change several at once, you don't know which one helped.

The lines that start with `Buffers` show how many pages were found in memory (`hit`) and how many had to be read from outside it (`read`). A query that's slow only the first time was probably waiting for the disk. `explain analyze` prints these lines by default since version 18. Before that, you add the option `buffers`.

Finally, check how often the application sends the query. A quick query that's sent 500 times for one page can do more harm than a slow one that's sent once, and no plan will show you that.

## Explain it

Answer out loud before you open the points: **a query got slow. How do you find out why?**

<details>
<summary>What a good answer covers</summary>

- Run it with `explain analyze`, with the real values and on realistic data.
- Look for a step that reads many rows and passes on few. An index may be missing, or the query can't use the one that's there.
- Compare the estimated rows with the actual ones. A large difference means that the plan was chosen for the wrong situation, often because of old statistics.
- Look at how many times a step runs, and how many times the application sends the query.
- Change one thing, then look at the plan again.

</details>
