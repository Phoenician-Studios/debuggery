> A **constraint** is a rule that the database checks on every write, such as "no two members have the same email". A write that breaks it is refused.

Your code checks things before it saves them. But other code writes to the same tables: an import script, an older version that's still running, a colleague fixing something by hand. A constraint holds for all of them.

In this example, `unique` means that no two members can have the same email. `references member` means that a loan has to belong to a member who exists, which makes `member_id` a **foreign key**. Keeping such references valid is called referential integrity. `check` is any rule you like about the row. The **primary key** is the column that identifies a row, so it's unique and never null.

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

The last one is easy to forget. A foreign key works in both directions, so you can't remove a member who still has loans. Decide what should happen, and say so: `on delete cascade` removes the loans too, and `on delete set null` keeps them without a member.

## Checking first isn't enough

This is how many people make sure that a name is only taken once: look for it, and insert it if it isn't there. Now watch two people sign up at the same moment. `-- Ana:` means that the lines below it are sent by Ana, and `-- Ben:` that they're sent by Ben, each on a connection of their own.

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

Both looked, both saw nothing, and both went ahead. This is a check-then-act race condition: the check was right when it ran and out of date a moment later. No `if` in your code can close that gap, because the other request may be running on a different server.

A unique constraint does. This time, Ana works in a transaction: after `begin`, nothing she does is final until `commit`. Ben's insert has to wait for that, and only then gets its answer.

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

`INSERT 1` means that one row was added, and `INSERT 0` that none was. With `on conflict do nothing`, Ben gets a count to look at instead of an error. `on conflict (nickname) do update` changes the row that's already there, which is called an **upsert**.

## What constraints cost

A unique constraint creates an index, and every write has to keep it up to date. A foreign key adds a lookup in the other table to each insert. Both cost far less than cleaning up wrong data later.

A unique column can still hold several nulls in PostgreSQL and MySQL, because null isn't equal to anything, not even to another null. Add `not null` if every row needs a value.

## Use both

Keep the check in your code. It gives people a friendly message while they type. The constraint is what makes it true. When it refuses something, catch that one error and turn it into the same friendly message.

Give your constraints names, such as `constraint one_loan_per_book unique (book_id)`. The name is in the error, and it's how your code can tell which rule was broken.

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
