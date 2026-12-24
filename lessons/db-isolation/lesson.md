> An **isolation level** is the setting that decides how much a transaction notices of what other transactions do while it runs.

A transaction groups steps, so that they all happen or none do. It starts with `begin`. `commit` makes its changes final and shows them to everyone, and `rollback` throws them away.

PostgreSQL starts you on the most relaxed level it has, `read committed`, and so do many other databases.

There, every statement sees whatever has been committed when that statement starts. Ask the same thing twice and you can get two answers. In the example, somebody makes a report while the front desk takes a new booking.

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

The second count includes a row that wasn't there the first time. That's called a phantom read. When a row you've already read has a different value the second time, it's a non-repeatable read. For a page that shows one list, that's fine. For a report whose total has to match its rows, it isn't.

Reading changes that haven't been committed yet is called a dirty read. PostgreSQL doesn't allow that at any level.

## repeatable read: one moment in time

At this level, the whole transaction sees the database as it was at its first query.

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

The count stayed the same. The update was refused, because the row had changed since that moment, and writing over it would lose the other change. The answer to this error is to start the whole transaction again, so code that uses this level needs a retry around it.

## What still gets through

Two transactions can each follow the rules and break them together. A pool needs at least one lifeguard on duty. Ana and Ben both want to go home, and both check first.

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

Nobody is watching the pool. They changed different rows, so there was no clash to notice. This is called write skew.

`serializable` catches it. It promises a result that you could also have got by running the transactions one after the other.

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

Ben's transaction failed. When he tries again, he'll see that he's the only one left.

## Choosing

| Level             | What can still surprise you                          | What your code has to do |
| ----------------- | ---------------------------------------------------- | ------------------------ |
| `read committed`  | Non-repeatable reads, phantom reads and lost updates | Lock, or update in place |
| `repeatable read` | Write skew                                           | Retry on that error      |
| `serializable`    | Nothing                                              | Retry on that error      |

Most applications stay on the default and protect the few places that matter with a constraint, a single `update` or `for update`. Reach for `serializable` when a rule covers several rows and you can't write it as a constraint.

The names are standard and the behavior isn't. MySQL starts on its own version of `repeatable read`, which works differently. Look yours up before you rely on it.
