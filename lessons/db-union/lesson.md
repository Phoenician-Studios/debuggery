> **`UNION`** is an operation that combines the rows of two queries into one result. `INTERSECT` keeps only the rows that both queries return, and `EXCEPT` keeps those that the first one returns and the second one doesn't.

They're called **set operations**. A [join](/lessons/db-joins) puts columns next to each other, so its rows get wider. A union puts rows below each other, so the result gets longer. You need one when the same kind of thing is stored in two places, such as orders from this year and an archive of the older ones.

A pottery studio sells its cups at the counter and in an online shop, and each has a table of its own. This lists all the sales together:

```sql
create table counter_sale (id int primary key, day date, item text, price numeric(6, 2));
create table online_sale (id int primary key, day date, item text, price numeric(6, 2), email text);
insert into counter_sale values
  (1, '2026-05-04', 'Cup', 18.00),
  (2, '2026-05-06', 'Vase', 42.00);
insert into online_sale values
  (1, '2026-05-05', 'Cup', 18.00, 'ana@example.com'),
  (2, '2026-05-07', 'Plate', 25.00, 'ben@example.com');

select day, item, price, 'counter' as channel from counter_sale
union all
select day, item, price, 'online' from online_sale
order by day;
```

```output
INSERT 2
INSERT 2
 day        | item  | price | channel
------------+-------+-------+---------
 2026-05-04 | Cup   | 18.00 | counter
 2026-05-05 | Cup   | 18.00 | online
 2026-05-06 | Vase  | 42.00 | counter
 2026-05-07 | Plate | 25.00 | online
```

Three rules apply to the two queries:

- **They need the same number of columns,** with compatible types.
- **The columns are matched by their position,** and their names don't matter. If one query says `item, price` and the other one `price, item`, you get an error at best. When both columns have the same type, you get wrong data. The names in the result come from the first query.
- **`order by` at the end sorts the whole result.** Without it, you can't rely on the rows of the first query coming first.

## Remove duplicates, or keep them

`union` compares all the rows and keeps only one of those that are the same, as `distinct` does. `union all` keeps every row. The shorter one looks like the normal case, and that leads to a mistake that's hard to see. Here's the studio's income, calculated both ways:

```sql
create table counter_sale (id int primary key, day date, item text, price numeric(6, 2));
create table online_sale (id int primary key, day date, item text, price numeric(6, 2), email text);
insert into counter_sale values
  (1, '2026-05-04', 'Cup', 18.00),
  (2, '2026-05-06', 'Vase', 42.00);
insert into online_sale values
  (1, '2026-05-05', 'Cup', 18.00, 'ana@example.com'),
  (2, '2026-05-07', 'Plate', 25.00, 'ben@example.com');

select sum(price) as income from (
  select price from counter_sale
  union
  select price from online_sale
) as sale;

select sum(price) as income from (
  select price from counter_sale
  union all
  select price from online_sale
) as sale;
```

```output
INSERT 2
INSERT 2
 income
--------
 85.00
 income
--------
 103.00
```

The studio sold two cups for 18.00, and the first query counted one of them. Nothing fails, and with test data in which every price is different, the number is even right.

So write `union all`, unless you want duplicates to be removed. It's also faster, because the database doesn't have to compare the rows.

## Find what's in both, or only in one

Sometimes you do want each value once. The studio also gives courses. It wants a list of all its customers, then those who have taken a course and bought something online, and then those who have only taken a course:

```sql
create table course_guest (email text, course text);
create table online_sale (id int primary key, email text);
insert into course_guest values
  ('ana@example.com', 'Glazing'),
  ('cleo@example.com', 'Glazing'),
  ('cleo@example.com', 'First bowl');
insert into online_sale values (1, 'ana@example.com'), (2, 'ben@example.com');

select email as customer from course_guest union select email from online_sale order by customer;

select email as both from course_guest intersect select email from online_sale;

select email as only_course from course_guest except select email from online_sale;
```

```output
INSERT 3
INSERT 2
 customer
------------------
 ana@example.com
 ben@example.com
 cleo@example.com
 both
-----------------
 ana@example.com
 only_course
------------------
 cleo@example.com
```

All three remove duplicates, so Cleo is there only once, although she took two courses. The order matters for `except`: the other way around, it would return Ben. Oracle's own word for `except` is `minus`.

You can often write the last two with [`exists` and `not exists`](/lessons/db-subqueries) as well, and you have to when you also need columns that aren't part of the comparison, such as the name of the course. `intersect` and `except` always compare whole rows. They also treat two `null`s as the same value, which [`=` doesn't](/lessons/db-null).

`except` is useful at work for another reason. When you've rewritten a slow query, you can check that it still returns the same rows. Put `except all` between the old query and the new one, and then try it the other way around. Both have to come back empty. Plain `except` isn't enough for that, because it doesn't notice when a row is there twice in only one of them.

## Explain it

Answer out loud before you open the points: **what's the difference between `union` and `union all`, and which one do you use?**

<details>
<summary>What a good answer covers</summary>

- Both put the rows of two queries into one result. `union` removes duplicates, and `union all` keeps every row.
- `union all` by default. It's faster, because nothing has to be compared.
- `union` in a total loses money without an error: two sales at the same price become one.
- `union` when each value should be there once, such as the email address of each customer.
- The queries need the same number of columns, and the columns are matched by position and not by name.

</details>
