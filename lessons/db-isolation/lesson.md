> An **isolation level** is the setting that decides which changes by other transactions a transaction can see while it runs.

A [transaction](/lessons/db-transactions) groups several steps, so that they all happen or none do. It starts with `begin`. `commit` makes its changes final and shows them to everyone, and `rollback` throws them away. While it's running, other transactions are running too, and they may change the very rows that it's reading.

Full isolation would mean that each transaction behaves as if it ran alone. That costs speed, so databases let you choose how much of it you need. Many applications never change the default, and many developers don't know what it lets through. That matters as soon as a decision depends on data that somebody else can change.

The levels are defined by what can go wrong:

- A **dirty read** sees a change that another transaction hasn't committed yet.
- A **non-repeatable read** reads the same row twice and gets two values, because another transaction changed it and committed in between.
- A **phantom read** runs the same query twice and gets different rows, because another transaction added or removed some.
- A **serialization anomaly** is a result that you couldn't get by running the transactions one after the other, in any order.

Each level allows fewer of them than the one above it:

| Level            | What can still happen                                           |
| ---------------- | --------------------------------------------------------------- |
| Read uncommitted | All four                                                        |
| Read committed   | Non-repeatable reads, phantom reads and serialization anomalies |
| Repeatable read  | Phantom reads and serialization anomalies                       |
| Serializable     | None of them                                                    |

That's what the SQL standard says. A database may be stricter, and PostgreSQL is: it never allows dirty reads, and its `repeatable read` allows no phantom reads either.

## read committed: the default

PostgreSQL and many other databases start at this level. Every statement sees what was committed at the moment when that statement started. In this example, a hotel prepares a report on its bookings while the front desk takes a new one:

```sql
create table booking (room text, guest text);
insert into booking values ('blue', 'Kim'), ('green', 'Lee');

-- Report:
begin;
select count(*) from booking;
-- Desk:
insert into booking values ('red', 'Mo');
-- Report:
select count(*) from booking;
commit;
```

```output
INSERT 2
Report: BEGIN
Report:
 count
-------
 2
Desk: INSERT 1
Report:
 count
-------
 3
Report: COMMIT
```

The second count includes a booking that wasn't there the first time, so this is a phantom read. For a page that shows a single list, that's fine. For a report whose total has to match its rows, it isn't.

## repeatable read: one moment in time

At this level, the whole transaction works with a **snapshot**, which is the database as it was at the transaction's first query, plus the transaction's own changes. This time, the front desk adds a booking and also corrects a name, and the report then tries to change that same name:

```sql
create table booking (room text, guest text);
insert into booking values ('blue', 'Kim'), ('green', 'Lee');

-- Report:
begin isolation level repeatable read;
select count(*) from booking;
-- Desk:
insert into booking values ('red', 'Mo');
update booking set guest = 'Kimberly' where room = 'blue';
-- Report:
select count(*) from booking;
update booking set guest = 'Kim K.' where room = 'blue';
rollback;
```

```output
INSERT 2
Report: BEGIN
Report:
 count
-------
 2
Desk: INSERT 1
Desk: UPDATE 1
Report:
 count
-------
 2
Report: ERROR: could not serialize access due to concurrent update
Report: ROLLBACK
```

The count stayed the same, as the report needs. The update was refused, because the row had changed since the snapshot, and writing over it would have lost the other change. The answer to this error is to run the whole transaction again, so code that uses this level needs a retry around it.

## What still gets through

Two transactions can each follow the rules and break them together. A pool needs at least one lifeguard on duty. Ana and Ben both want to go home, and each of them first checks that somebody else is there:

```sql
create table lifeguard (name text primary key, on_duty boolean);
insert into lifeguard values ('Ana', true), ('Ben', true);

-- Ana:
begin isolation level repeatable read;
select count(*) from lifeguard where on_duty;
-- Ben:
begin isolation level repeatable read;
select count(*) from lifeguard where on_duty;
-- Ana:
update lifeguard set on_duty = false where name = 'Ana';
commit;
-- Ben:
update lifeguard set on_duty = false where name = 'Ben';
commit;
select count(*) from lifeguard where on_duty;
```

```output
INSERT 2
Ana: BEGIN
Ana:
 count
-------
 2
Ben: BEGIN
Ben:
 count
-------
 2
Ana: UPDATE 1
Ana: COMMIT
Ben: UPDATE 1
Ben: COMMIT
Ben:
 count
-------
 0
```

Now nobody is on duty. Each of them changed a different row, so neither update was refused. This is a serialization anomaly known as **write skew**: two transactions read the same data, and each writes something that makes the other's decision wrong.

`serializable` prevents it. It guarantees a result that you could also have gotten by running the transactions one after the other. PostgreSQL does that without any extra waiting. (Two updates of the same row still wait for each other, as they do at every level.) It watches what the transactions read and write, and stops one of them when the result could go wrong.

```sql
create table lifeguard (name text primary key, on_duty boolean);
insert into lifeguard values ('Ana', true), ('Ben', true);

-- Ana:
begin isolation level serializable;
select count(*) from lifeguard where on_duty;
-- Ben:
begin isolation level serializable;
select count(*) from lifeguard where on_duty;
-- Ana:
update lifeguard set on_duty = false where name = 'Ana';
commit;
-- Ben:
update lifeguard set on_duty = false where name = 'Ben';
rollback;
select name from lifeguard where on_duty;
```

```output
INSERT 2
Ana: BEGIN
Ana:
 count
-------
 2
Ben: BEGIN
Ben:
 count
-------
 2
Ana: UPDATE 1
Ana: COMMIT
Ben: ERROR: could not serialize access due to read/write dependencies among transactions
Ben: ROLLBACK
Ben:
 name
------
 Ben
```

Ben's transaction failed. When it runs again, it sees that he's the only one left, and he has to stay.

## Choosing a level

A higher level takes work in your code. With PostgreSQL's `repeatable read` and `serializable`, you have to be ready to run a transaction again when it's refused. With `read committed`, you have to prevent [lost updates](/lessons/db-lost-updates) yourself.

Many applications stay on the default, and protect the few places that matter with a constraint, a single `update` or `for update`. Use `serializable` when a rule covers several rows and you can't write it as a constraint, as with the lifeguards.

Before you rely on a level, look up how your database implements it, because the names are standard and the behavior isn't. MySQL, for example, starts at its own version of `repeatable read`. It doesn't refuse an update to a row that has changed since the snapshot, so a lost update can get through.

## Explain it

Answer out loud before you open the points: **what's the difference between `repeatable read` and `serializable`?**

<details>
<summary>What a good answer covers</summary>

- With `repeatable read`, a transaction sees one snapshot, so what it has read doesn't change under it.
- Two transactions can still each make a decision from that snapshot that the other makes wrong. That's write skew.
- `serializable` guarantees the same result as running them one after the other.
- In PostgreSQL both can refuse a transaction, so the code has to retry it. MySQL's `repeatable read` doesn't refuse, and lets lost updates through.
- The standard allows phantom reads at `repeatable read`. PostgreSQL prevents them.

</details>
