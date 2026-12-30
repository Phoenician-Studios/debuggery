> **`CASE`** is an expression that checks conditions in order and returns the result of the first one that's true. It's how SQL writes `if` and `else`, and it can stand wherever a value can.

People ask for categories that the data doesn't have. The table says that a request has waited 31 days, and the report should say "overdue". You could load the rows and decide that in your program, but then the database can't count or sort by the category, and every other program that needs it has to repeat the rule.

A city keeps a list of broken streetlights and wants each one repaired within a week. `days` says how long a light has been broken, and it's `null` for one that was reported without a date:

```sql
create table streetlight (id int primary key, district text, days int);
insert into streetlight values
  (1, 'North', 2),
  (2, 'North', 9),
  (3, 'South', 31),
  (4, 'South', null);

select id, days,
  case
    when days > 30 then 'overdue'
    when days > 7 then 'late'
    when days <= 7 then 'on time'
    else 'unknown'
  end as repair
from streetlight
order by id;
```

```output
INSERT 4
 id | days | repair
----+------+---------
 1  | 2    | on time
 2  | 9    | late
 3  | 31   | overdue
 4  | null | unknown
```

The order of the conditions matters. 31 days is more than 30 and also more than 7, and the first match decides. If you swapped the first two conditions, no light would ever be overdue.

`else` covers everything that no condition matched. Without it, those rows get `null`. It's tempting to write `else 'on time'` here and save a condition, but then the light without a date would count as on time, because comparing `null` with a number [is never true](/lessons/db-null). Write a condition for each category that you know, and leave `else` for what you didn't expect.

All the results of a `case` need one common type. A column can't hold a number in one row and `'unknown'` in the next, unless you convert the number to text with `days::text`.

## Several totals in one query

The city now asks for one line for each district: how many lights were reported, how many of them are still broken, and how many of those are late. With a `where` for each number, that takes three queries. The **`FILTER`** clause gives an aggregate a condition of its own, so a single query can return all three, which is called **conditional aggregation**. For a repaired light, `days` is how long the repair took:

```sql
create table streetlight (id int primary key, district text, days int, status text);
insert into streetlight values
  (1, 'North', 2, 'broken'),
  (2, 'North', 9, 'broken'),
  (3, 'North', 12, 'repaired'),
  (4, 'South', 31, 'broken'),
  (5, 'South', 5, 'repaired'),
  (6, 'West', 3, 'repaired');

select district,
  count(*) as reported,
  count(*) filter (where status = 'broken') as broken,
  count(*) filter (where status = 'broken' and days > 7) as late
from streetlight
group by district
order by district;
```

```output
INSERT 6
 district | reported | broken | late
----------+----------+--------+------
 North    | 3        | 2      | 1
 South    | 2        | 1      | 1
 West     | 1        | 0      | 0
```

Each `filter` only decides which rows its own aggregate sees. A `where` for the whole query would remove rows from all three totals. With `where status = 'broken'`, West wouldn't be in the report at all, although a 0 is what the city wants to read there.

With a `filter` for each status, you'd get a column for each status. Turning values from the rows into columns like this is called a **pivot**.

`filter` is part of the SQL standard, but MySQL doesn't have it. There, and in a lot of older code, the condition goes into a `case` inside the aggregate. This query counts the broken lights in four ways, and one of them is wrong:

```sql
create table streetlight (id int primary key, status text);
insert into streetlight values (1, 'broken'), (2, 'broken'), (3, 'repaired');

select
  count(*) filter (where status = 'broken') as with_filter,
  sum(case when status = 'broken' then 1 else 0 end) as with_sum,
  count(case when status = 'broken' then 1 end) as with_count,
  count(case when status = 'broken' then 1 else 0 end) as wrong
from streetlight;
```

```output
INSERT 3
 with_filter | with_sum | with_count | wrong
-------------+----------+------------+-------
 2           | 2        | 2          | 3
```

`sum` adds up ones and zeros. `count` counts every value that isn't `null`, and a 0 is a value too, so with `else 0` it counts all of the rows. Leave out the `else`, and the repaired light becomes `null` and isn't counted.

## Percentages

The next question is what share of the broken lights is late. There are two traps in dividing one total by the other. The first is that PostgreSQL drops the decimals when it divides two integers:

```sql
select 2 / 3 as whole, 100 * 2 / 3 as still_whole, round(100.0 * 2 / 3, 1) as percent;
```

```output
 whole | still_whole | percent
-------+-------------+---------
 0     | 66          | 66.7
```

As soon as one of the numbers has decimals, as `100.0` does, the result has them too. MySQL behaves differently here, and returns 0.6667 for `2 / 3`.

The second trap is a district without any broken lights, because dividing by zero is an error, and that one row makes the whole query fail. `nullif(a, b)` returns `null` if the two are equal, and otherwise `a`. To keep the example short, the totals from the report above are in a table here:

```sql
create table total (district text, broken int, late int);
insert into total values ('North', 2, 1), ('South', 1, 1), ('West', 0, 0);

select district, round(100.0 * late / broken) as percent_late from total;
select district, round(100.0 * late / nullif(broken, 0)) as percent_late from total;
```

```output
INSERT 3
ERROR: division by zero
 district | percent_late
----------+--------------
 North    | 50
 South    | 100
 West     | null
```

Dividing by `null` gives `null`, and that's the right answer for West: without broken lights, there's no share to calculate. In the report itself, the two aggregates take the place of `late` and `broken`, and the second one becomes `nullif(count(*) filter (where status = 'broken'), 0)`.

## An order of your own

`order by` sorts text by the alphabet, and that puts "low" between "high" and "normal". A `case` can give each word a number to sort by:

```sql
create table streetlight (id int primary key, priority text);
insert into streetlight values (1, 'low'), (2, 'high'), (3, 'normal');

select id, priority
from streetlight
order by case priority when 'high' then 1 when 'normal' then 2 else 3 end;
```

```output
INSERT 3
 id | priority
----+----------
 2  | high
 3  | normal
 1  | low
```

This is the simple form of `case`, which compares one value with several others. It compares them with `=`, so `when null` never matches. If a value can be missing, use the form from the first example, which the SQL standard calls a searched `case`, and write `when priority is null`.

If you need the same `case` in a second query, think about a table instead, with a row for each priority and its rank. The queries [join](/lessons/db-joins) it. When the city adds "urgent", you insert a row, and you don't have to find every query that has the list in it.

## Explain it

Answer out loud before you open the points: **for each region, a report needs the number of orders, how many of them are open, and what percentage of the open ones is late. How would you get that with a single query?**

<details>
<summary>What a good answer covers</summary>

- Group by region, and give each total its own condition, as in `count(*) filter (where status = 'open')`.
- In a database without `filter`, such as MySQL, use `sum(case when status = 'open' then 1 else 0 end)`.
- `count` with `else 0` is a common mistake. It counts every row, because 0 isn't `null`.
- A `where` for the open orders would remove rows from the other totals, and regions without open orders would disappear.
- For a percentage, multiply by `100.0`, so that the decimals aren't dropped, and put `nullif(..., 0)` around the number that you divide by.

</details>
