> A **deadlock** is a situation in which two or more transactions each hold a lock that another one needs, so none of them can go on.

You don't have to write any locks yourself to get one. A transaction keeps every row that it has changed locked until it ends, so any two features that update the same rows can run into each other. It usually starts when traffic grows, with an error in the log that nobody can repeat.

Two transactions are enough, if they want the same two rows in opposite order:

```walkthrough
deadlock
```

In SQL, it looks like this. Two guests want to exchange their seats. Ana and Ben each send that request, and they start with different seats:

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

Ben waits for Ana, who waits for Ben. Neither can ever go on. After a second of waiting, PostgreSQL looks for a cycle like this, which is called **deadlock detection**. It ends one of the transactions, the **victim**, so that the other can finish. You don't get to choose which one. Here it was Ben's, and his `commit` answered `ROLLBACK`, because a transaction that has failed can only be undone.

Waiting for a lock isn't a deadlock by itself. If Ana's transaction is only slow, Ben gets his turn when it ends. In a deadlock, that moment never comes.

## Always take the locks in the same order

If everybody starts with the lowest seat number, there can't be a cycle. The second one simply waits at the first row, without holding anything that the other one needs. This is called **lock ordering**. In this version, both lock the two rows at the start, sorted by number:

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

Ben had to wait, and then saw that the seats had already been exchanged. Lock everything that you'll need at the start of the transaction, sorted by id. The same rule works for [threads and locks](/#/lessons/java-locks) in your own code.

## Where they come from in real code

- **A loop that updates rows in the order in which a user picked them.** Two users pick the same rows in a different order. Sort the ids first.
- **Two features that touch the same tables.** One writes orders and then stock, and the other writes stock and then orders. Agree on one order for both.
- **A slow call to another service in the middle of a transaction.** It doesn't cause the cycle, but it keeps the locks for seconds, which gives a cycle time to form. Make the call before the transaction, and keep transactions short.
- **An `update` whose `where` has no index.** By default, MySQL locks every row that it reads on the way, and not only the ones that it changes.

## When one happens anyway

Even careful code gets a deadlock now and then. The database has undone everything that the victim did, so you can run the whole transaction again from the start. Retry two or three times, with a short random pause, so that the same two don't meet again. Be careful if the transaction also did something outside the database, such as sending an email, because that isn't undone.

A retry only hides the problem, so find out which two transactions met, and fix the order.

If something is stuck right now, `pg_stat_activity` shows what each connection is doing, and `pg_blocking_pids(pid)` says who it's waiting for. Look for a connection that is `idle in transaction`. It started a transaction and never finished it, and it keeps its locks until it does.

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
