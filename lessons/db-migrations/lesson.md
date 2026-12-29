> A **schema migration** is a change to the structure of a database, written as a script that runs once on every copy of the database, in the same order.

The scripts live in the repository, next to the code that needs them. That's how the database on your laptop, the one for the tests and the one in production all get the same tables, and why a change to a table is reviewed like any other code. Flyway and Liquibase run the scripts in Java, Alembic in Python, and Prisma Migrate or Drizzle Kit in TypeScript. They keep a list in the database of the ones that have already run, so don't edit a script after that. Write a new one.

On your laptop, a migration is over in a moment, because the table is small and nothing else is using it. In production, the table may have millions of rows, and the application is using it while you change it. Two things can go wrong there: the change makes everybody wait, or the code that's running no longer fits the table.

## A short change can block everybody

`alter table` has to lock the table, and most of its forms take the strongest lock that PostgreSQL has, `ACCESS EXCLUSIVE`. While somebody holds it, nobody else can use the table, not even to read. If the change takes a millisecond, that sounds harmless. But the migration has to get the lock first.

Here, a marathon has opened its sign-up page. Somebody is running a report on the runners when a migration adds a column, and then a visitor opens the page. The comments say who sends the lines below them:

```sql
create table runner (
  id int generated always as identity primary key,
  name text not null
);
insert into runner (name) values ('Ana'), ('Ben');

-- Report:
begin;
select count(*) from runner;
-- Migration:
alter table runner add column country text;
-- Visitor:
select name from runner where id = 1;
-- Report:
commit;
```

```output
INSERT 2
Report: BEGIN
Report:
 count
-------
 2
Migration: (waiting)
Visitor: (waiting)
Report: COMMIT
Migration: ALTER
Visitor:
 name
------
 Ana
```

The report only reads, but its transaction keeps a weak lock on the table until it ends, and the migration has to wait for that. The visitor only reads as well, which would be fine next to the report. But PostgreSQL serves locks in order, so the visitor has to wait behind the migration. If the report takes ten minutes, nobody can use the table for ten minutes, because of a change that needs a millisecond.

Start your migrations with `set lock_timeout = '2s'`. A migration that doesn't get its lock within two seconds then fails with `canceling statement due to lock timeout`. The visitors go on, and you try again a little later. Without that line, PostgreSQL waits for as long as it takes.

## What happens while the table is locked

Once the migration has the lock, the question is how much work it does before it releases the lock:

- **It only changes the description of the table.** Adding a column, renaming one and dropping one take a moment, however many rows there are. A new column can also have a default, as long as it's the same for every row.
- **It reads every row.** `set not null` and a new `check` or foreign key do that, because the rows that are already there have to follow the rule too.
- **It writes every row again.** That's the case for most changes of a column's type, and for a new column whose default differs from row to row, such as `uuidv7()`.

With a `lock_timeout`, the first kind is no problem for the database. The other two can take minutes on a large table, and all that time, people can't write to it. Except with a new foreign key, they can't read it either. This is PostgreSQL's list. Other databases have their own, so look a change up before you run it.

## Do the slow part without blocking anybody

For an index and for a new [constraint](/lessons/db-constraints), PostgreSQL can do the slow part while everybody goes on working.

**`create index concurrently`** builds an [index](/lessons/db-indexes) without stopping people from writing to the table. It differs from other migrations in two ways, so give it a script of its own:

- **It can't run inside a transaction.** Many migration tools start one for every script, so tell yours to run this one without.
- **It shouldn't have a `lock_timeout`.** It waits for transactions that are already running, but people can read and write in the meantime. A timeout would only stop it halfway, and leave an index behind that's marked as invalid. So set it to 0 here. If the build fails for another reason, drop the invalid index before you try again.

**A new constraint** takes two steps. The marathon now wants a phone number from every runner, and Ben signed up without one:

```sql
create table runner (
  id int generated always as identity primary key,
  name text not null,
  phone text
);
insert into runner (name, phone) values ('Ana', '555-0101'), ('Ben', null);

alter table runner add constraint runner_has_phone not null phone not valid;
insert into runner (name) values ('Cleo');
alter table runner validate constraint runner_has_phone;

update runner set phone = '555-0102' where name = 'Ben';
alter table runner validate constraint runner_has_phone;
```

```output
INSERT 2
ALTER
ERROR: null value in column "phone" of relation "runner" violates not-null constraint
ERROR: column "phone" of relation "runner" contains null values
UPDATE 1
ALTER
```

With `not valid`, the constraint applies to every row that's added or changed from now on, and PostgreSQL doesn't check the others yet, so it's quick. That's why Cleo was refused. `validate constraint` then reads the whole table, but with a weaker lock, so people can keep reading and writing. It failed because of Ben, and passed once he had a number.

This also works for a `check` and for a foreign key. For `not null`, it needs PostgreSQL 18 or later. Before that, people used `check (phone is not null)`.

## Old and new code run at the same time

A release often puts the new version of the code on the servers one after another, so that the site stays up. That's called a **rolling deployment**. For a few minutes, some run the new version and some still run the old one, and all of them use the same database. And if the new version turns out to be broken, you go back to the old one, but the table stays changed. So a migration has to work with the code before it and with the code after it.

Renaming a column doesn't. The database is done in a moment, and the old code fails right away:

```sql
create table runner (
  id int generated always as identity primary key,
  name text not null,
  phone text not null
);
insert into runner (name, phone) values ('Ana', '555-0101');

-- Migration:
alter table runner rename column phone to emergency_phone;
-- OldServer:
select name, phone from runner where id = 1;
-- NewServer:
select name, emergency_phone from runner where id = 1;
```

```output
INSERT 1
Migration: ALTER
OldServer: ERROR: column "phone" does not exist
NewServer:
 name | emergency_phone
------+-----------------
 Ana  | 555-0101
```

If you release the code first, the new servers fail instead, until the migration has run. Neither order works, so you need more than one release. This is called **expand and contract**, or parallel change:

1. **Expand.** Add the column `emergency_phone` and keep `phone`. The old code doesn't fill in the new column, so for now, it has to accept `null`.
2. **Write to both.** Release code that writes to both columns and still reads the old one.
3. **Copy the old values** into the new column. Now that every row has one, make it `not null`, in the two steps from the last section.
4. **Read the new column.** Release code that does, and still writes to both, so that you can go back.
5. **Contract.** Remove the `not null` from `phone`, and then release code that doesn't use that column anymore. Once you're sure that you won't go back, drop it.

It's easy to forget the first half of step 5. The code in that release no longer fills in `phone`, so if the column is still `not null`, every new sign-up fails. `alter table runner alter column phone drop not null` prevents that, and it only takes a moment.

Copying the old values in step 3 is called a **backfill**. A single `update` would keep every row that it changes locked until it has done them all, so go through the ids and copy a few at a time:

```sql
create table runner (
  id int generated always as identity primary key,
  name text not null,
  phone text not null,
  emergency_phone text
);
insert into runner (name, phone) values
  ('Ana', '555-0101'), ('Ben', '555-0102'), ('Cleo', '555-0103');

update runner set emergency_phone = phone
where id between 1 and 2 and emergency_phone is distinct from phone;

update runner set emergency_phone = phone
where id between 3 and 4 and emergency_phone is distinct from phone;

select count(*) as missing from runner where emergency_phone is distinct from phone;
```

```output
INSERT 3
UPDATE 2
UPDATE 1
 missing
---------
 0
```

In production, a small program sends the `update` in a loop, with a thousand ids or so at a time and each one in a transaction of its own. `is distinct from` compares two values and also works with [`null`](/lessons/db-null). It finds the rows without a copy, and those where an old server changed only `phone` during the release.

That's a lot of work for a better name, and often it isn't worth it. The code can use the new name while the column keeps the old one. But the same steps also change a column's type, split a column in two, or move it to another table, and there you often have no choice.

Dropping a column that nobody needs takes two releases as well. An [ORM](/lessons/db-orms) names every column that it knows in its queries, so the old code fails even if it never looks at the value. Remove the column from the code first, and drop it after that release.

## Explain it

Answer out loud before you open the points: **how do you rename a column that a busy application is using?**

<details>
<summary>What a good answer covers</summary>

- Ask whether it's worth it, because the code can use a new name without a change to the table.
- Not in one step. During a release, the old and the new code run at the same time, and you may have to go back.
- Expand and contract: add the new column, write to both, copy the old values, read the new one, and drop the old one in the end.
- Look after `not null` at both ends. The new column can only get it after the copy, and the old one has to lose it before the code stops writing to it.
- Copy the values in small batches, so that no row stays locked for long.
- Set a `lock_timeout` for every `alter table`. While it waits for its lock, everybody who comes later waits behind it.

</details>
