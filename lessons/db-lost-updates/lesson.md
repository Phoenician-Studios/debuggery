> A **lost update** is when two people or processes read the same value, both change it, and the second write overwrites the first. Nobody gets an error.

It can happen whenever your code reads a value, changes it and writes it back, because someone else can do the same in between. This is called a **read-modify-write** cycle, and the bug is a kind of race condition.

```walkthrough
lost-update
```

Here Ana and Ben each have a connection of their own. The comments say who sends the lines below them.

```sql
create table shelf (item text primary key, jars int);
insert into shelf values ('honey', 10);

-- Ana:
select jars from shelf where item = 'honey';
-- Ben:
select jars from shelf where item = 'honey';
-- Ana:
update shelf set jars = 9 where item = 'honey';
-- Ben:
update shelf set jars = 7 where item = 'honey';
select jars from shelf where item = 'honey';
```

```output
INSERT 1
Ana:
 jars
------
 10
Ben:
 jars
------
 10
Ana: UPDATE 1
Ben: UPDATE 1
Ben:
 jars
------
 7
```

Ana took one jar and Ben took three. Six should be left, and the shelf says seven. A transaction is a group of steps between `begin` and `commit` that succeed or fail together. Putting one around each person's steps wouldn't change anything here. By default, it doesn't stop others from working in between.

There are three usual ways to prevent it.

## 1. Let the database do the arithmetic

Send the change, not the result. This is an **atomic update**: reading and writing are one step, and nobody can get in between.

```sql
create table shelf (item text primary key, jars int);
insert into shelf values ('honey', 10);

-- Ana:
begin;
update shelf set jars = jars - 1 where item = 'honey' and jars >= 1;
-- Ben:
update shelf set jars = jars - 3 where item = 'honey' and jars >= 3;
-- Ana:
commit;
-- Ben:
select jars from shelf where item = 'honey';
```

```output
INSERT 1
Ana: BEGIN
Ana: UPDATE 1
Ben: (waiting)
Ana: COMMIT
Ben: UPDATE 1
Ben:
 jars
------
 6
```

An update locks the rows it changes until its transaction ends, so Ben waits, which the output shows as `(waiting)`. When it's his turn, PostgreSQL reads the row again and takes three from nine. The `jars >= 3` part is checked again too. If too few are left, he gets `UPDATE 0`, so always look at that number.

## 2. Lock the row while you think

Sometimes the decision needs real code. `select ... for update` reads the row and locks it, as if you had already changed it.

```sql
create table shelf (item text primary key, jars int);
insert into shelf values ('honey', 10);

-- Ana:
begin;
select jars from shelf where item = 'honey' for update;
-- Ben:
begin;
select jars from shelf where item = 'honey' for update;
-- Ana:
update shelf set jars = 9 where item = 'honey';
commit;
-- Ben:
update shelf set jars = 6 where item = 'honey';
commit;
```

```output
INSERT 1
Ana: BEGIN
Ana:
 jars
------
 10
Ben: BEGIN
Ben: (waiting)
Ana: UPDATE 1
Ana: COMMIT
Ben:
 jars
------
 9
Ben: UPDATE 1
Ben: COMMIT
```

Ben's read had to wait, and then gave him the new number. This is **pessimistic locking**: it assumes that there will be a conflict and prevents it. Keep the transaction short, since everyone who wants that row is standing in line behind you.

## 3. Notice that it changed

When a person has a form open for ten minutes, you can't hold a lock that long. Keep a version number on the row, and only save if it's still the one you read.

```sql
create table page (id int primary key, body text, version int);
insert into page values (1, 'Draft', 1);

-- Ana:
update page set body = 'Better draft', version = 2 where id = 1 and version = 1;
-- Ben:
update page set body = 'My draft', version = 2 where id = 1 and version = 1;
```

```output
INSERT 1
Ana: UPDATE 1
Ben: UPDATE 0
```

Ben changed no rows. Your code sees the 0 and can tell him that the page was edited in the meantime. This is **optimistic locking**: it assumes that conflicts are rare and checks when it saves. It's what `@Version` does in JPA, Java's usual way to work with a database.

Try all three on the same two people:

```experiment
lost-updates
```

## Which one?

Use the first whenever the change fits in one statement. Use a version when people edit things, and when clashes are rare. Use `for update` when clashes are common, or when running into one means redoing a lot of work.

A stricter [isolation level](/#/lessons/db-isolation) can help too. At `repeatable read`, PostgreSQL refuses the second update with an error, and your code has to run the transaction again. MySQL uses the same name for a level that lets the update through, so check what yours does.

## Explain it

Answer out loud before you open the points: **what's the difference between optimistic and pessimistic locking, and when do you use each?**

<details>
<summary>What a good answer covers</summary>

- Pessimistic locking locks the row when it's read, so others wait. In SQL that's `select ... for update`.
- Optimistic locking locks nothing. It keeps a version on the row and saves only if the version is still the same.
- Pessimistic suits frequent conflicts and short transactions. It costs waiting, and it can cause [deadlocks](/#/lessons/db-deadlocks), where two transactions wait for each other.
- Optimistic suits rare conflicts and long edits, such as an open form. The code has to handle the case where nothing was saved.
- If the change fits in one `update`, neither is needed.

</details>
