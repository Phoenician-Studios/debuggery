> A **lost update** is when two people or processes read the same value, both change it, and the second write overwrites the first. Nobody gets an error.

It can happen whenever your code reads a value, changes it and writes it back, because someone else can do the same in between. It's a kind of race condition.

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

There are three good ways out.

## 1. Let the database do the arithmetic

Send the change, not the result.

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

Ben's read had to wait, and then gave him the new number. This is called a pessimistic lock. Keep the transaction short, since everyone who wants that row is standing in line behind you.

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

Ben changed no rows. Your code sees the 0 and can tell him that the page was edited in the meantime. This is an optimistic lock, and it's what `@Version` does in JPA, Java's usual way to work with a database.

Try all three on the same two people:

```experiment
lost-updates
```

## Which one?

Use the first whenever the change fits in one statement. Use a version when people edit things, and when clashes are rare. Use `for update` when clashes are common, or when running into one means redoing a lot of work.
