> A **deadlock** is when two or more transactions each hold a lock that another one needs, so none of them can go on.

A transaction keeps every row it has changed locked until it ends. Now let two of them want the same two rows, in opposite order.

```walkthrough
deadlock
```

```sql
create table seat (number int primary key, guest text);
insert into seat values (1, 'Ana'), (2, 'Ben');

-- Ana:
begin;
update seat set guest = 'Ben' where number = 1;
-- Ben:
begin;
update seat set guest = 'Ana' where number = 2;
update seat set guest = 'Ben' where number = 1;
-- Ana:
update seat set guest = 'Ana' where number = 2;
rollback;
-- Ben:
commit;
```

```output
INSERT 2
Ana: BEGIN
Ana: UPDATE 1
Ben: BEGIN
Ben: UPDATE 1
Ben: (waiting)
Ana: UPDATE 1
Ben: ERROR: deadlock detected
Ana: ROLLBACK
Ben: ROLLBACK
```

Ben waits for Ana, who waits for Ben. Neither can ever go on. After a second of waiting, PostgreSQL looks for a cycle like this, which is called **deadlock detection**. It ends one of the transactions, the victim, so that the other can finish.

Waiting for a lock isn't a deadlock by itself. If Ana's transaction is only slow, Ben gets his turn when it ends. In a deadlock, nobody's turn ever comes.

You don't get to choose the victim. Here it was Ben's, which is why his `commit` answered `ROLLBACK`: a transaction that has failed can only be undone.

## Always take them in the same order

There's no cycle when everybody starts with the lowest number. The second one simply waits at the first row, holding nothing. This is called **lock ordering**.

```sql
create table seat (number int primary key, guest text);
insert into seat values (1, 'Ana'), (2, 'Ben');

-- Ana:
begin;
select * from seat where number in (1, 2) order by number for update;
-- Ben:
begin;
select * from seat where number in (1, 2) order by number for update;
-- Ana:
update seat set guest = 'Ben' where number = 1;
update seat set guest = 'Ana' where number = 2;
commit;
-- Ben:
commit;
```

```output
INSERT 2
Ana: BEGIN
Ana:
 number | guest
--------+-------
 1      | Ana
 2      | Ben
Ben: BEGIN
Ben: (waiting)
Ana: UPDATE 1
Ana: UPDATE 1
Ana: COMMIT
Ben:
 number | guest
--------+-------
 1      | Ben
 2      | Ana
Ben: COMMIT
```

Lock everything you'll need at the start, sorted by id. This works for threads and locks in your own code as well.

## Where they come from in real code

- A loop that updates rows in the order a user picked them. Sort the ids first.
- Two features that touch the same tables, one writing orders and then stock, the other stock and then orders.
- A slow call to another service in the middle of a transaction. It doesn't cause the cycle, but it keeps the locks for seconds, and gives the cycle time to form.
- An `update` whose `where` has no index. By default, MySQL locks every row it reads on the way, not only the ones it changes.

## Living with them

Even careful code gets one now and then. The database has undone everything the victim did, so you can run the whole transaction again from the start. Be careful if it also did something outside the database, such as sending an email: that isn't undone. Retry two or three times, with a short random pause so that the same two don't meet again. Then fix the order, because a retry hides the problem and doesn't solve it.

If something is stuck right now, `pg_stat_activity` shows what each connection is doing, and `pg_blocking_pids(pid)` says who it's waiting for. A connection that is `idle in transaction` has forgotten to finish, and it keeps its locks until it does.

## Explain it

Answer out loud before you open the points: **what is a deadlock, and how do you prevent one?**

<details>
<summary>What a good answer covers</summary>

- Two transactions each hold a lock that the other needs, so neither can go on.
- The database notices the cycle and ends one of them with an error.
- Take locks in the same order everywhere, for example sorted by id.
- Keep transactions short, and don't call other services inside them.
- Retry the transaction that was ended, all of it, a few times at most.

</details>
