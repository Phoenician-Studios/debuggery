> A column's **data type** is the set of values that it can hold, together with what the database can do with them, such as adding up numbers or comparing dates. You choose one for each column when you define a table with **`CREATE TABLE`**.

A table often outlives the code that was written for it. You can rewrite a function in an afternoon, but when you change the type of a column, PostgreSQL normally writes the whole table again, and nobody can read or change it in the meantime. With millions of rows, that takes a while, so the types deserve some thought at the start.

It's tempting to make every column text, because text accepts everything. An aquarium did that with the tickets that it sells online. Now it asks for its highest price, and lists the tickets by the day of the visit:

```sql
create table ticket (visitor text, price text, visit_day text);
insert into ticket values
  ('Ana', '9.50', '2026-06-12'),
  ('Ben', '24.00', '2026-06-31'),
  ('Cleo', '18.00', '12 June');

select max(price) from ticket;
select visitor, visit_day from ticket order by visit_day;
```

```output
INSERT 3
 max
------
 9.50
 visitor | visit_day
---------+------------
 Cleo    | 12 June
 Ana     | 2026-06-12
 Ben     | 2026-06-31
```

Text is compared character by character, and `9` comes after `2`, so the cheapest ticket has the highest price. June has no 31st day, `12 June` doesn't say which year, and the database saved both without a complaint.

Here's the same table with a suitable type for each column:

```sql
create table ticket (
  id bigint generated always as identity primary key,
  visitor text not null,
  price numeric(8, 2) not null,
  visit_day date not null,
  sold_at timestamptz not null default now()
);

insert into ticket (visitor, price, visit_day) values
  ('Ana', 9.50, '2026-06-12'),
  ('Ben', 24.00, '2026-06-30');
insert into ticket (visitor, price, visit_day) values ('Cleo', 18.00, '2026-06-31');
insert into ticket (visitor, price, visit_day) values ('Dan', 'cheap', '2026-06-12');

select max(price), sum(price) from ticket;
```

```output
INSERT 2
ERROR: date/time field value out of range: "2026-06-31"
ERROR: invalid input syntax for type numeric: "cheap"
 max   | sum
-------+-------
 24.00 | 33.50
```

The wrong values are now refused as they arrive, while somebody can still correct them. What comes after a type matters as well. A column accepts `null` unless you write `not null`, so write it wherever a value is always needed. `default` gives the value to use when an insert leaves the column out, here the current time. The lesson on [constraints](/lessons/db-constraints) shows more rules that a table can enforce.

## Which type to use

- **`int`** is for integers up to about 2.1 billion. `bigint` goes much further.
- **`numeric(8, 2)`** is for money. It holds up to 8 digits, 2 of them after the point.
- **`text`** holds text of any length. `varchar(20)` refuses text that's longer than 20 characters.
- **`boolean`** is either `true` or `false`.
- **`date`** is a day, without a time or a time zone.
- **`timestamptz`** is a moment, such as the time of a sale.

You'll see `varchar(255)` in many tables. In PostgreSQL it's no faster than `text`, so only set a limit when there's a reason for that number.

## Money has to be exact

`real` and `double precision` are floating-point types, like `number` in JavaScript, and they store [approximations of most decimals](/lessons/math-decimals). `numeric` is exact. (`::` is a **cast**, which converts a value to a type.)

```sql
select 0.1::double precision + 0.2::double precision as approximate, 0.1 + 0.2 as exact;
select 19.999::numeric(8, 2) as rounded;
```

```output
 approximate         | exact
---------------------+-------
 0.30000000000000004 | 0.3
 rounded
---------
 20.00
```

A comparison with `=` can fail because of such a difference, and in a sum over many orders the differences add up. That's why money goes into `numeric`, or into an integer that counts cents.

The second query shows that `numeric(8, 2)` rounds a value that has more decimals, and reports no error. The same happens when you insert one. If the rules for rounding matter, as they do for taxes, round in your own code before you save.

## Moments and time zones

`timestamptz` is short for `timestamp with time zone`, so people expect it to store the zone, and it doesn't. PostgreSQL converts the value to UTC when it's saved, and to the time zone of your connection when you read it.

Plain `timestamp` holds a date and a time of day, and nothing that says where. If a value comes with an offset from UTC, such as `+02`, the offset is ignored. Here, one sale is saved in both types, and then read by somebody in Paris and somebody in New York:

```sql
create table sale (visitor text, moment timestamptz, clock timestamp);
insert into sale values ('Ana', '2026-06-12 23:30+02', '2026-06-12 23:30+02');

set time zone 'Europe/Paris';
select moment from sale;
set time zone 'America/New_York';
select moment from sale;
select clock from sale;
```

```output
INSERT 1
SET
 moment
------------------------
 2026-06-12 23:30:00+02
SET
 moment
------------------------
 2026-06-12 17:30:00-04
 clock
---------------------
 2026-06-12 23:30:00
```

The two values of `moment` are the same instant, shown in each reader's own time. `clock` says 23:30 in New York as well, and nothing in the table tells you that it was the time in Paris. So use `timestamptz` for everything that has happened, such as a sale or a sign-in. An appointment in the future is different: [store its local time and the name of the zone](/lessons/dates), because the rules for the clocks can change before then.

## An id for every row

`generated always as identity` numbers the rows, and `primary key` makes sure that each number is there only once. In older code you'll find `serial`, which does nearly the same.

- **Use `bigint`.** An `int` key ends at about 2.1 billion. With 100 new rows a second, that's after eight months, and changing the type of such a large table is slow. A `bigint` takes only four more bytes.
- **Don't expect the numbers to be complete.** An insert that's refused or rolled back can use up a number. If your invoices need numbers without gaps, count them separately.
- **Consider a `uuid` when ids are created outside the database,** for example on a phone that's offline. Choose version 7, because those ids sort by the time at which they were made. New rows then go to the end of the index, while the random ids of version 4 are spread all over it, which is slower on a large table. Libraries can create them in your app, and PostgreSQL has had a function for it, `uuidv7()`, since version 18.

## Explain it

Answer out loud before you open the points: **which types would you use for a price and for the time of a sale, and why?**

<details>
<summary>What a good answer covers</summary>

- `numeric` for the price, or an integer that counts cents, because both are exact.
- Floating-point types store approximations, so sums drift and comparisons with `=` can fail.
- `timestamptz` for the sale. It's stored in UTC and shown in the reader's time zone, and it doesn't keep the zone itself.
- `timestamp` ignores the offset, so nobody can tell later which moment was meant.
- Neither should be text, which accepts values that make no sense and sorts numbers character by character.

</details>
