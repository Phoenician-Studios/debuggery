> **SQL injection** is an attack in which input from a user becomes part of an SQL statement and changes what it does. It works when a program builds SQL by joining strings.

Say a library's website looks up books by title. Unpublished ones must stay hidden. The program puts whatever the visitor typed between two quotes. Here is what the database receives, first for an ordinary visitor and then for one who typed `x' or '1'='1`.

```sql
create table book (title text, is_published boolean);
insert into book values ('Moby Dick', true), ('Secret memoir', false);

select title from book where is_published and title = 'Moby Dick';
select title from book where is_published and title = 'x' or '1'='1';
```

```output
INSERT 2
 title
-----------
 Moby Dick
 title
---------------
 Moby Dick
 Secret memoir
```

The quote in the input ended the text early, and the rest was read as SQL. `'1'='1'` is always true, so the condition holds for every row, and the hidden book is on the page. In the same way, an attacker can read other tables, get past a login, or change data.

An ordinary name such as O'Brien breaks a query like this too. So a syntax error for a name with an apostrophe is a warning that the code can be attacked.

## Send the values separately

The fix is a **parameterized query**. The SQL has a placeholder where the value goes, and the value is sent next to it. The database reads the statement first and never looks for SQL in the value.

This can be shown in SQL itself with a **prepared statement**, where `$1` is the placeholder.

```sql
create table book (title text, is_published boolean);
insert into book values ('Moby Dick', true), ('Secret memoir', false);

prepare find_book (text) as
  select title from book where is_published and title = $1;
execute find_book('Moby Dick');
execute find_book('x'' or ''1''=''1');
```

```output
INSERT 2
PREPARE
 title
-----------
 Moby Dick
 title
-------
```

The second search found nothing and gave back a table with no rows, because no book has that strange title. (Two quotes in a row are how SQL writes one quote inside a text.)

In a program it looks like this:

- Node with `pg`: `db.query('select title from book where title = $1', [title])`
- Java with JDBC: `prepareStatement("select title from book where title = ?")`, and then `setString(1, title)`
- Spring Data JPA: `@Query("select b from Book b where b.title = :title")`

An ORM such as Hibernate or Prisma does this for you, until you write a query as a string yourself. A prepared statement doesn't help either if you join the input into its text first.

## What can't be a parameter

Only values can. The name of a table or a column, or the direction of a sort, is part of the statement. If a visitor can choose what to sort by, compare the choice with a list of what you allow, and use the text from your own list. This is called an **allowlist**.

## More layers

- Give the application's database user only the rights it needs. This is the principle of **least privilege**, and it limits the damage.
- Don't show database errors to visitors. They tell an attacker what the tables look like.
- Check input anyway, because it gives people better messages. Don't rely on it for safety: O'Brien is a valid name.
- Don't remove or double the quotes yourself. It's easy to miss a case, and a number in the query has no quotes to protect it.

## Explain it

Answer out loud before you open the points: **what is SQL injection, and how do you prevent it?**

<details>
<summary>What a good answer covers</summary>

- Input is joined into the text of a query, and part of it is run as SQL.
- An attacker can read, change or delete data, or get past a login.
- Parameterized queries prevent it. The statement and the values are sent separately, so a value is never read as SQL.
- Names of columns and tables can't be parameters. Pick them from an allowlist.
- Least privilege limits the damage if something is missed. Removing quotes by hand isn't a fix.

</details>
