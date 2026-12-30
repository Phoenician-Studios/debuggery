> A **constraint** is a rule that the database checks on every write, such as "no two members have the same email". A write that breaks it is refused.

Your code already checks data before it saves it, so why repeat the rule in the database? Because your code isn't the only writer. An import script, an older version that's still running, or a colleague who corrects something by hand all write to the same tables. Once wrong data is in there, every feature that reads it has to deal with it, and cleaning it up costs far more than refusing it would have.

A library keeps members and their loans. These are the rules it gives to the database:

- The **primary key** is the column, or group of columns, that identifies a row, so it's unique and never `null`.
- `unique` on the email means that no two members can have the same one.
- `references member` makes `member_id` a **foreign key**: each loan has to belong to a member who exists. Keeping such references valid is called **referential integrity**.
- `check` can hold any rule about the row, here that a loan lasts from 1 to 60 days.

The program then breaks each of the rules once:

```sql
create table member (id int primary key, email text not null unique);
create table loan (
  id int generated always as identity,
  member_id int not null references member,
  days int not null check (days between 1 and 60)
);
insert into member values (1, 'ana@example.com');

insert into loan (member_id, days) values (1, 14);
insert into loan (member_id, days) values (1, 400);
insert into loan (member_id, days) values (2, 14);
insert into member values (2, 'ana@example.com');
delete from member where id = 1;
```

```output
INSERT 1
INSERT 1
ERROR: new row for relation "loan" violates check constraint "loan_days_check"
ERROR: insert or update on table "loan" violates foreign key constraint "loan_member_id_fkey"
ERROR: duplicate key value violates unique constraint "member_email_key"
ERROR: update or delete on table "member" violates foreign key constraint "loan_member_id_fkey" on table "loan"
```

The first loan was saved, and the other four statements were refused. The last one is easy to forget: a foreign key works in both directions, so you can't remove a member who still has loans. Decide what should happen, and write it in the table. `on delete cascade` removes the loans too, and `on delete set null` keeps them without a member.

## Checking first isn't enough

This is how many people make sure that a nickname is only taken once: look for it, and insert it if it isn't there. It works as long as one person signs up at a time.

In the next example, Ana and Ben sign up at the same moment, and both want to be "fox". `-- Ana:` means that the lines below it are sent by Ana, and `-- Ben:` that they're sent by Ben, each on a connection of their own:

```sql
create table account (nickname text);

-- Ana:
select count(*) from account where nickname = 'fox';
-- Ben:
select count(*) from account where nickname = 'fox';
-- Ana:
insert into account values ('fox');
-- Ben:
insert into account values ('fox');
select * from account;
```

```output
Ana:
 count
-------
 0
Ben:
 count
-------
 0
Ana: INSERT 1
Ben: INSERT 1
Ben:
 nickname
----------
 fox
 fox
```

Both looked, both saw that the name was free, and both inserted it. This is a **check-then-act** race condition: the check was right when it ran, and out of date a moment later. An `if` in your code can't close that gap, and neither can a lock in your code, because the other request may be running on a different server.

A unique constraint can, because all of the requests go through the same database. This time, Ana works in a [transaction](/lessons/db-transactions), so nothing that she does is final until `commit`. Ben's insert has to wait for that, and only then gets its answer:

```sql
create table account (nickname text unique);

-- Ana:
begin;
insert into account values ('fox');
-- Ben:
insert into account values ('fox') on conflict do nothing;
-- Ana:
commit;
```

```output
Ana: BEGIN
Ana: INSERT 1
Ben: (waiting)
Ana: COMMIT
Ben: INSERT 0
```

`INSERT 1` means that one row was added, and `INSERT 0` that none was. With `on conflict do nothing`, Ben gets that count instead of an error. `on conflict (nickname) do update` changes the row that's already there, which is called an **upsert**.

## Keep the check in your code as well

The two do different jobs. The check in your code gives people a friendly message while they're typing. The constraint makes sure that the rule holds. When the database refuses a write because of it, catch that one error, and turn it into the same friendly message.

Your code needs to know which rule was broken, and the error contains the name of the constraint. So choose the name yourself, as in `constraint one_loan_per_book unique (book_id)`.

## What constraints cost

A unique constraint creates an index, and every write has to keep it up to date. A foreign key adds a lookup in the other table to each insert. Both are small compared with the time it takes to repair wrong data.

One detail surprises people. In PostgreSQL and MySQL, a unique column can still hold several `null` values, because `null` isn't equal to anything, including another `null`. If every row needs a value, add `not null`.

## Explain it

Answer out loud before you open the points: **why isn't it enough to check in your code that an email is free before you insert it?**

<details>
<summary>What a good answer covers</summary>

- Two requests can both check before either of them inserts. Both see that it's free, and both insert.
- A lock in your code doesn't help when the requests run on different servers.
- A unique constraint is checked by the database on every write, whoever sends it.
- The second insert is refused. Your code catches that error, or uses `on conflict`.
- The check in the code is still useful for a friendly message.

</details>
