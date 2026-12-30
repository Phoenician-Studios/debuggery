> **`INSERT`**, **`UPDATE`** and **`DELETE`** are the SQL statements that change the rows of a table. They add new rows, change the values in existing ones, and remove them.

Almost everything that an application saves reaches the database as one of these three. A library often writes them for you, but you'll still write them yourself: in a migration, in a script that cleans up old data, or to correct a customer's order by hand. That's when they're dangerous, because an `update` or a `delete` applies to every row that matches its condition, and the database never asks whether you meant it.

An animal shelter keeps its animals in a table. Three new ones arrive on the same morning:

```sql
create table animal (
  id int generated always as identity primary key,
  name text not null,
  kind text not null,
  status text not null default 'waiting',
  weight numeric
);

insert into animal (name, kind)
values ('Biscuit', 'dog'), ('Olive', 'cat'), ('Pepper', 'dog')
returning id, name, status, weight;
```

```output
 id | name    | status  | weight
----+---------+---------+--------
 1  | Biscuit | waiting | null
 2  | Olive   | waiting | null
 3  | Pepper  | waiting | null
```

The statement names the columns that it fills, and the database takes care of the others. `id` is the table's **primary key**, which means that every row has one and no two rows have the same. It's also an **identity column**, so each new row gets the next number. `status` has a default value, and `weight` has none, so it's `null`. The lesson on [tables](/lessons/db-tables) shows how to choose all of these.

Always write that list of columns. Without it, the values go into the columns in the order in which the table was declared, and nobody who reads the statement can tell which value is which. If the test database has the same columns in a different order, the values can end up in the wrong ones.

`returning` sends back the rows that the statement changed, so your program learns the new ids without a second query. It works with `update` and `delete` too. It isn't part of the SQL standard, so other databases may have their own way to do this.

An insert can also take a `select` in place of `values`. The rows are then copied from one table to another inside the database, without a trip to your program and back.

## The count is the only warning

Olive has been adopted, and somebody sets her status. The first statement does that. The second one has the wrong id, and the third one has no condition at all:

```sql
create table animal (id int primary key, name text, status text);
insert into animal values (1, 'Biscuit', 'waiting'), (2, 'Olive', 'waiting'), (3, 'Pepper', 'waiting');

update animal set status = 'adopted' where id = 2;
update animal set status = 'adopted' where id = 20;
update animal set status = 'adopted';

select name, status from animal order by id;
```

```output
INSERT 3
UPDATE 1
UPDATE 0
UPDATE 3
 name    | status
---------+---------
 Biscuit | adopted
 Olive   | adopted
 Pepper  | adopted
```

All three succeeded. The number after `UPDATE` says how many rows matched, and it's the only sign that two of them went wrong.

**When nothing matches, that isn't an error.** A program that doesn't look at the count tells its user that everything went well, although nothing was saved. Database libraries give you the number, for example as `rowCount` in `pg` for Node.js and as the return value of `executeUpdate` in Java's JDBC. If you expected one row and changed none, report it, for example with a `404 Not Found`.

**When too much matches, that isn't an error either.** Without `where`, a statement applies to the whole table, and `delete from animal` would have emptied it. By the time you see `UPDATE 3`, the old values are gone.

A condition that's too broad does the same damage as a missing one. So if you change data by hand, work in this order:

1. **Write the condition in a `select` first.** Look at the rows, and count them. If you mean one row, use its primary key, because there may be a second Olive.
2. **Start a [transaction](/lessons/db-transactions).** Until you commit it, you can still undo the change.
3. **Use the same condition in the `update` or `delete`,** and compare its count with yours.
4. **Commit if the two match.** If they don't, roll back. Do one or the other soon, because nobody else can change those rows until you do.

The new value can depend on the old one, as in `set weight = weight + 0.5`. That's also the safe way to change a number when several people may do it at once, as the lesson on [lost updates](/lessons/db-lost-updates) shows.

## Three ways to remove data

`delete` always removes whole rows. To clear a single value, `update` it to `null`. Two other statements go further:

| Statement                         | What it removes                          |
| --------------------------------- | ---------------------------------------- |
| `delete from animal where id = 3` | The rows that match                      |
| `truncate animal`                 | All rows. The empty table stays          |
| `drop table animal`               | The table itself, together with its rows |

`truncate` is much faster than `delete` on a large table, because it doesn't go through the rows one by one. In return, it can't have a condition, and nobody else can use the table until its transaction ends. In PostgreSQL you can still roll it back. In MySQL you can't, because `truncate` commits by itself.

Often you don't want to remove the row at all. If the shelter deleted every animal that was adopted, it couldn't say how many it had placed last year. So applications often keep the row and mark it, with a status or with a column such as `deleted_at`, which is called a **soft delete**. The cost is that every query has to leave out the marked rows, and one that forgets shows data that should be gone. It's also no solution when a customer has the right to have their personal data erased, because the data is still there.

## Explain it

Answer out loud before you open the points: **you have to correct a few rows by hand in a production database. How do you make sure that you change only those?**

<details>
<summary>What a good answer covers</summary>

- Run a `select` with the same condition first, and look at the rows and their number.
- Use the primary key when you mean a single row.
- Make the change in a transaction, compare its count with yours, and only then commit.
- Without `where`, or with a condition that's too broad, more rows change than you wanted, and there's no error.
- Changing no rows isn't an error either, so a program has to check the count.

</details>
