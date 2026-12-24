> A **query plan** is the list of steps a database chooses to answer a query: how it reads each table, in what order, and how it joins them.

To see it, put `explain analyze` in front of the query. The output is a tree: each step gets its rows from the steps indented below it.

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

Read it from the inside out:

1. It read all 1,000 authors and kept one.
2. It put that one in a hash table, which works like a `Map`.
3. It read all 20,000 books and looked each one up there. Twenty matched. This way of joining is called a **hash join**.

Steps 1 and 3 did a lot of work for very little. Look for that first: a step that handles far more rows than the ones it passes on.

## The same query with an index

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

Now it finds the author, then that author's books, and touches 21 rows in place of 21,000. The two `Bitmap` steps belong together: the lower one collects from the index where the matching rows are, and the upper one fetches them. A `Nested Loop` runs its second step once for each row of the first. That's ideal for one author. For 100,000 of them a hash join is better, so neither is good or bad by itself. The third kind is a **merge join**, which walks through two inputs that are sorted by the same column, side by side. `loops=` tells you how often a step ran, and `rows=` is the average for each run.

## When the estimate is wrong

The planner, which other databases call the query optimizer, chooses the steps. It works out a cost for each possible plan and takes the cheapest. For that it has to estimate how many rows each step will give, from statistics it keeps about every table. The number of rows is called the **cardinality**. Plain `explain analyze` shows both numbers, so you can compare them. If it expected 10 rows and got 400,000, it picked its plan for a different situation.

- **The statistics are old**, often after a big import. Run `analyze` on the table.
- **Two columns are correlated**, such as city and country. The planner treats them as unrelated and estimates too low. `create statistics` tells PostgreSQL to look at them together.

## A way to go about it

- Look at the slow query with the real values and on data the size of production's. Fifty rows are fast whatever you do.
- `explain analyze` really runs the query. Put a `delete` or an `update` between `begin` and `rollback`.
- Add `buffers` to see how much was read from memory and from disk. A query that's slow only the first time was waiting for the disk.
- Check how often it runs as well. A quick query sent 500 times for one page is slower than one that takes its time.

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
