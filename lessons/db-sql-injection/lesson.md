> **SQL injection** is an attack in which input from a user becomes part of an SQL statement and changes what it does. It works when a program builds an SQL statement by concatenating strings.

It's one of the oldest attacks on the web, the fix has been known for decades, and it still happens. The reason is that the vulnerable code looks harmless and passes every test with ordinary input. A single query like that can expose the whole database, including tables that the page has nothing to do with.

A library's website lets visitors look up a book by its title, and unpublished books must stay hidden. The program puts whatever the visitor typed between two quotes. This is what the database receives, first from an ordinary visitor, and then from one who typed `x' or '1'='1`:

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

The quote in the input ended the string early, and the rest was read as SQL. `'1'='1'` is always true, so the condition holds for every row, and the hidden book is on the page. In the same way, an attacker can read other tables, get past a sign-in form, or change and delete data.

You don't need an attacker to discover this. A visitor called O'Brien breaks a query like this too, so if a name with an apostrophe causes a syntax error, treat it as a security problem and not as a formatting bug.

## Send the values separately

The fix is a **parameterized query**. The SQL contains a placeholder where the value belongs, and the value is sent next to it. The database reads the statement first, so by the time it sees the value, there's nothing left to change. Whatever the visitor typed is only ever compared with titles.

You can see this in SQL itself with a **prepared statement**, where `$1` is the placeholder. The second search uses the attacker's input again (two quotes in a row are how SQL writes one quote inside a string):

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

The attack found nothing, because no book has that strange title.

In a program, it looks like this:

- Node.js with `pg`: `db.query('select title from book where title = $1', [title])`
- Java with JDBC: `prepareStatement("select title from book where title = ?")`, and then `setString(1, title)`
- Spring Data JPA: `@Query("select b from Book b where b.title = :title")`

An ORM, a library such as Hibernate or Prisma that maps rows to objects, does this for you, until you write a query as a string yourself. The placeholder is what protects you. If you join the input into the text first and then prepare the statement, you're as vulnerable as before.

## What can't be a parameter

Only values can be parameters. The name of a table or a column, or the direction of a sort, is part of the statement itself. If visitors can choose what to sort by, compare their choice with a list of the columns that you allow, and put the text from your own list into the query. This is called an **allowlist**.

## Limit the damage

Parameterized queries are the fix. These measures help when somebody forgets one:

- **Give the application's database user only the rights that it needs,** which is the principle of **least privilege**. If the website never deletes a table, its user shouldn't be able to.
- **Don't show database errors to visitors.** They tell an attacker what your tables look like.
- **Check the input, but don't rely on it for safety.** It gives people better messages. It can't tell a harmless quote from a dangerous one, because O'Brien is a valid name.
- **Don't remove or double the quotes yourself.** It's easy to miss a case, and a number in a query has no quotes around it to protect.

## Explain it

Answer out loud before you open the points: **what is SQL injection, and how do you prevent it?**

<details>
<summary>What a good answer covers</summary>

- Input is joined into the text of a query, and part of it is run as SQL.
- An attacker can read, change or delete data, or get past a sign-in form.
- Parameterized queries prevent it. The statement and the values are sent separately, so a value is never read as SQL.
- Names of columns and tables can't be parameters. Pick them from an allowlist.
- Least privilege limits the damage if something is missed. Removing quotes by hand isn't a fix.

</details>
