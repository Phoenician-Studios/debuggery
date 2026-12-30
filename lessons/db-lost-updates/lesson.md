> A **lost update** is a concurrency bug in which two people or processes read the same value, both change it, and the second write overwrites the first. Nobody gets an error.

It can happen wherever your code reads a value, changes it and writes it back, which is called a **read-modify-write** cycle. While your code is busy with the change, somebody else can do the same. It's a kind of race condition, so it rarely shows up in a test, and in production you only see the result: a stock level that's wrong, or an edit that has disappeared.

```walkthrough
lost-update
```

The next example shows the same in SQL. A shop has 10 jars of honey on the shelf. Ana sells one of them and Ben sells three, at the same moment, each on a connection of their own. The comments say who sends the lines below them:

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

Six jars should be left, and the shelf says seven. Each statement did what it was asked to do. The mistake is in the 9 and the 7, which were calculated from a number that was no longer true.

Many people expect a transaction to prevent this. Putting `begin` and `commit` around each person's steps wouldn't change anything here. A transaction makes your own steps succeed or fail together. By default, it doesn't stop others from working in between.

There are three common ways to prevent a lost update.

## 1. Let the database do the arithmetic

Send the change instead of the result. `jars = jars - 1` reads and writes in a single step, so nobody can get in between. This is called an **atomic update**:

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

An update locks the rows that it changes until its transaction ends. That's why Ben had to wait, which the output shows as `(waiting)`. When it was his turn, PostgreSQL read the row again and took three from nine.

It also checked `jars >= 3` again. If too few jars had been left, he would have gotten `UPDATE 0`, so always look at that number. It's how your code finds out that nothing was changed.

## 2. Lock the row while you decide

Sometimes the change depends on a decision that takes real code, such as a discount that you calculate from the customer's history. `select ... for update` reads the row and locks it, as if you had already changed it:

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

Ben's read had to wait, and then gave him the new number. This is called **pessimistic locking**, because it assumes that there will be a conflict and prevents it. Keep the transaction short, since everyone who wants to change that row, or lock it, is waiting behind you.

A plain `select` doesn't wait. In PostgreSQL, a row lock only stops others from writing or locking the row, so anybody can still read it, and they get the old value. Every piece of code that reads the row in order to change it therefore has to use `for update`. A transaction that locks several rows can also run into a [deadlock](/lessons/db-deadlocks), where two transactions wait for each other.

## 3. Notice that it has changed

When somebody has a form open for ten minutes, you can't hold a lock for that long. Instead, keep a version number on the row, and save only if it's still the one that you read. Here, Ana and Ben both opened version 1 of the same page:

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

Ben changed no rows. Your code sees the 0, and can tell him that somebody edited the page in the meantime. This is called **optimistic locking**, because it assumes that conflicts are rare, and checks only when it saves. It's what `@Version` does in JPA, Java's standard API for mapping objects to tables.

You can try all three on the same two people:

```experiment
lost-updates
```

## Which one to use

- **Use an atomic update** whenever the change fits in one statement. It's the shortest and the fastest.
- **Use a version** when people edit things in a form, or when conflicts are rare. Your code has to handle the case where nothing was saved.
- **Use `for update`** when conflicts are common, or when running into one would mean repeating a lot of work.

A stricter [isolation level](/lessons/db-isolation) can help too. At `repeatable read`, PostgreSQL refuses the second update with an error, and your code has to run the transaction again. MySQL uses the same name for a level that lets the update through, so check what yours does.

## Explain it

Answer out loud before you open the points: **what's the difference between optimistic and pessimistic locking, and when do you use each?**

<details>
<summary>What a good answer covers</summary>

- Pessimistic locking locks the row when it's read, with `select ... for update`. Others who want to change or lock it have to wait. A plain `select` doesn't wait, and sees the old value.
- Optimistic locking locks nothing. It keeps a version on the row and saves only if the version is still the same.
- Pessimistic suits frequent conflicts and short transactions. It costs waiting, and it can cause [deadlocks](/lessons/db-deadlocks), where two transactions wait for each other.
- Optimistic suits rare conflicts and long edits, such as an open form. The code has to handle the case where nothing was saved.
- If the change fits in one `update`, neither is needed.

</details>
