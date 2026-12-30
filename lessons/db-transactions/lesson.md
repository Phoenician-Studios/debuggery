> A **transaction** is a group of statements that the database treats as a single operation: either all of their changes are saved, or none of them are.

Many operations take more than one statement. An order needs a row for itself and one for each item, and a transfer takes money from one account and adds it to another. Between two statements, a server can restart, a connection can drop, or the database can refuse the second one. The first change then stays on its own, and nothing in the data says that the rest is missing.

A budgeting app divides a customer's money into pots. A `check` makes the database refuse a balance below zero. Ana moves 80 into her savings, from a pot that only holds 50:

```sql
create table pot (name text primary key, balance int not null check (balance >= 0));
insert into pot values ('Everyday', 50), ('Savings', 100);

update pot set balance = balance + 80 where name = 'Savings';
update pot set balance = balance - 80 where name = 'Everyday';
select name, balance from pot order by name;
```

```output
INSERT 2
UPDATE 1
ERROR: new row for relation "pot" violates check constraint "pot_balance_check"
 name     | balance
----------+---------
 Everyday | 50
 Savings  | 180
```

The second statement was refused, but the first one had already been saved, so Ana now has 80 that came from nowhere. Taking the money out first wouldn't be enough to prevent this. A crash between the two statements could still leave the 80 out of one pot without adding it to the other.

`begin` starts a transaction, and `commit` ends it and saves its changes. Here's the same transfer in one:

```sql
create table pot (name text primary key, balance int not null check (balance >= 0));
insert into pot values ('Everyday', 50), ('Savings', 100);

begin;
update pot set balance = balance + 80 where name = 'Savings';
update pot set balance = balance - 80 where name = 'Everyday';
commit;
select name, balance from pot order by name;
```

```output
INSERT 2
BEGIN
UPDATE 1
ERROR: new row for relation "pot" violates check constraint "pot_balance_check"
ROLLBACK
 name     | balance
----------+---------
 Everyday | 50
 Savings  | 100
```

The program sent `commit`, and PostgreSQL returned `ROLLBACK`. After an error, it refuses all further statements of the transaction and undoes the ones before, so the savings are back at 100. (If you set a `savepoint` earlier in the transaction, you can go back to that point instead.)

Your code shouldn't rely on that. In MySQL, most errors undo only the statement that failed, and a `commit` after one saves the rest. So when a statement fails, send `rollback` yourself, which undoes everything since `begin`.

You can use `rollback` without an error, too. If you change data by hand and the number of rows isn't the one that you expected, it undoes the change.

## What others see in the meantime

Ana shares her pots with Ben. While she moves 30, he opens the app twice:

```sql
create table pot (name text primary key, balance int not null check (balance >= 0));
insert into pot values ('Everyday', 50), ('Savings', 100);

-- Ana:
begin;
update pot set balance = balance - 30 where name = 'Everyday';
-- Ben:
select name, balance from pot order by name;
-- Ana:
update pot set balance = balance + 30 where name = 'Savings';
commit;
-- Ben:
select name, balance from pot order by name;
```

```output
INSERT 2
Ana: BEGIN
Ana: UPDATE 1
Ben:
 name     | balance
----------+---------
 Everyday | 50
 Savings  | 100
Ana: UPDATE 1
Ana: COMMIT
Ben:
 name     | balance
----------+---------
 Everyday | 20
 Savings  | 130
```

When Ben looked first, the 30 had already left Ana's everyday pot, but only inside her transaction. PostgreSQL showed him the old balances, without making him wait. After the commit, he saw both changes. One query never shows him half of the transfer. If the app read each pot in a query of its own, the commit could still come between the two, and [isolation levels](/lessons/db-isolation) are about cases like that.

This doesn't solve every problem between two people. If both read a balance, calculate a new one in their app and save it, one of them can still [overwrite the other](/lessons/db-lost-updates), with or without a transaction.

## The four guarantees

Together, the guarantees of a transaction are known as **ACID**:

- **Atomicity:** all of the changes are saved, or none of them.
- **Consistency:** the data is valid before and after. The database makes sure of the rules that you've given it as [constraints](/lessons/db-constraints), such as the `check` above. For all other rules, your code is responsible.
- **Isolation:** transactions that run at the same time are kept apart, and the isolation level decides how strictly. In PostgreSQL, they never see each other's uncommitted changes. MySQL and SQL Server have a level, `read uncommitted`, at which they do.
- **Durability:** once a commit has succeeded, its changes survive a crash. By default, PostgreSQL confirms a commit only when the changes are in a log on disk, the **write-ahead log**.

## Where to begin and end

Without `begin`, every statement is a transaction of its own, which is called **autocommit**. An `update` that stops halfway through a million rows leaves none of them changed, so a single statement doesn't need one.

Put the statements that have to succeed together into a transaction, and as little else as possible. The rows that it changes stay locked until it ends, and everybody else who wants to change them has to wait.

- **Don't call another service inside one.** Whoever wants to change the same rows waits for as long as the call takes. A rollback can't undo it either: it only covers this database, and an email that has been sent stays sent. The lesson on [dual writes](/lessons/system-two-systems) shows what to do instead.
- **Use one connection for all of it.** With `pg` for Node.js, take a client from the pool and use it from `begin` to `commit`. `pool.query` may send each statement on a different connection, and then they aren't in the same transaction.
- **Know when your library commits.** Java's JDBC commits after each statement unless you turn that off, and in Spring you'd use [`@Transactional`](/lessons/spring-transactions). Python's `psycopg` starts a transaction at the first statement, so a script that never commits can end without saving anything.

## Explain it

Answer out loud before you open the points: **what is a transaction, and what does ACID stand for?**

<details>
<summary>What a good answer covers</summary>

- A group of statements whose changes are all saved, or none of them, such as the two halves of a transfer.
- **Atomicity** is that guarantee. `commit` saves the changes, and `rollback` undoes them.
- **Consistency:** the data follows its rules before and after. The database enforces the constraints, and your code the rest.
- **Isolation:** transactions that run at the same time are kept apart, and the isolation level decides how strictly. In PostgreSQL, nobody sees uncommitted changes.
- **Durability:** a committed change survives a crash.
- Keep it short, because it holds locks, and it can't undo anything outside the database.

</details>
