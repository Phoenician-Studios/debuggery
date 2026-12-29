> **Normalization** is the process of splitting data into tables so that each fact is stored in one place. The rules for it are called **normal forms**, and each one rules out a kind of problem.

It's tempting to start with one wide table, because it looks like the spreadsheet that the data came from, and because it takes no joins. The trouble starts with the first correction. If the same phone number is stored in 40 rows, somebody has to change all 40, and one day somebody changes only one.

That's what happens to this swimming school, which keeps its sign-ups in a single table. A course has one day and one teacher, a teacher has one phone number, and a child can take several courses:

```sql
create table signup (
  child text, course text, day text, teacher text, phone text,
  primary key (child, course)
);
insert into signup values
  ('Ana', 'Beginners', 'Monday', 'Mr. Lund', '555-0101'),
  ('Ben', 'Beginners', 'Monday', 'Mr. Lund', '555-0101'),
  ('Ana', 'Diving', 'Friday', 'Mr. Lund', '555-0101');

update signup set phone = '555-0199' where child = 'Ben' and course = 'Beginners';
select distinct teacher, phone from signup order by phone;
```

```output
INSERT 3
UPDATE 1
 teacher  | phone
----------+----------
 Mr. Lund | 555-0101
 Mr. Lund | 555-0199
```

Somebody corrected the number in the row where they noticed it. Now the teacher has two numbers, and the table can't tell you which one is right. This is one of three **anomalies** that repeated facts cause:

- **Update:** a fact is changed in one row, and not in the others.
- **Insertion:** a new course can't be saved until a child signs up for it.
- **Deletion:** when the last child leaves a course, its day and its teacher are gone too.

## Find out what depends on what

If you know the course, you know the day. That's a **functional dependency**: the day depends on the course. Before you design any tables, write these dependencies down, because the tables follow from them. For the swimming school, there are three:

- A child and a course together identify a sign-up.
- The course decides the day and the teacher.
- The teacher decides the phone number.

In a good design, every other column depends on **the key, the whole key, and nothing but the key**. Each part of that sentence is one of the normal forms:

| Form    | The rule                                                  | What breaks it here                          |
| ------- | --------------------------------------------------------- | -------------------------------------------- |
| **1NF** | Each field holds one value, and each row has a key        | A list such as `'Beginners, Diving'`         |
| **2NF** | 1NF, and nothing depends on only a part of the key        | The day depends on the course, not the child |
| **3NF** | 2NF, and no column outside the key depends on another one | The phone depends on the teacher             |

You apply them in that order. If you move the day, the teacher and the phone to a table of courses, the design is in second normal form. The phone is still repeated for every course that Mr. Lund teaches, because it depends on the course only by way of the teacher, which is called a **transitive dependency**. For the third form, you move the phone to a table of teachers.

There are stricter forms beyond these, starting with **Boyce-Codd normal form** (BCNF). In practice, when people call a design "normalized", they usually mean that it's in third normal form.

## The same data, split

Now children sign up for courses, courses refer to their teacher, and foreign keys connect the tables:

```sql
create table teacher (name text primary key, phone text not null);
create table course (
  name text primary key,
  day text not null,
  teacher text not null references teacher
);
create table signup (
  child text,
  course text references course,
  primary key (child, course)
);
insert into teacher values ('Mr. Lund', '555-0101');
insert into course values
  ('Beginners', 'Monday', 'Mr. Lund'),
  ('Diving', 'Friday', 'Mr. Lund'),
  ('Lifesaving', 'Sunday', 'Mr. Lund');
insert into signup values ('Ana', 'Beginners'), ('Ben', 'Beginners'), ('Ana', 'Diving');

update teacher set phone = '555-0199' where name = 'Mr. Lund';
select child, course.name as course, day, phone
from signup
join course on course.name = signup.course
join teacher on teacher.name = course.teacher
order by child, day;
```

```output
INSERT 1
INSERT 3
INSERT 3
UPDATE 1
 child | course    | day    | phone
-------+-----------+--------+----------
 Ana   | Diving    | Friday | 555-0199
 Ana   | Beginners | Monday | 555-0199
 Ben   | Beginners | Monday | 555-0199
```

A single update changed the number for every sign-up. The course "Lifesaving" can exist before anybody has signed up for it, and it will still exist when the last child leaves.

`signup` connects children and courses. A child can take many courses, and a course has many children, which is a **many-to-many** relationship. It always needs a table in between, often called a **junction table**. A one-to-many relationship, such as a teacher and their courses, only needs a foreign key on the side of the many.

Two details matter in a real design, and the example leaves them out to stay short:

- **Use an `id` as the key of children, courses and teachers.** Two children can be called Ana, and a name can change. Keep the rules on the real columns too: if `signup` gets an `id`, it still needs `unique (child_id, course_id)`, or the same child can sign up for a course twice.
- **Add an [index](/lessons/db-indexes) on `course` in `signup`.** The primary key has an index that starts with `child`, so it doesn't help you to find everyone in a course.

## A copy that isn't a repetition

An order stores the price of each item, although the product has a price too. That looks like the same fact stored twice, and it isn't. The product's price is what it costs today, and the order's price is what the customer paid. When the first one changes, the second one must not. The same goes for the address that an invoice was sent to.

So ask yourself: if the original changes, should the copy change as well? If it should, store a reference. If not, store the value.

## When to denormalize

**Denormalization** means storing a fact twice on purpose, to make reading faster. For example, each post on a forum can store the number of its comments, so that a list of 50 posts doesn't have to count them.

You pay for it with every write, because each one has to update the copies too: in the same transaction if they must always be right, or a little later if they may be behind for a moment. On a busy post, all of the new comments also have to wait for each other to change the same counter. A **materialized view** is a copy that the database creates from a query, and that it refreshes when you tell it to.

So start with a normalized design. If a query is too slow, look at [its plan](/lessons/db-query-plans) and add an index first. Joins on indexed keys are fast, so "joins are slow" isn't a reason by itself. Tables for reports are the usual exception. They're often denormalized from the start, because they're filled from the normalized tables, read all day, and never edited by hand.

## Explain it

Answer out loud before you open the points: **what is normalization, and when would you denormalize?**

<details>
<summary>What a good answer covers</summary>

- Each fact is stored in one place, and foreign keys connect the tables.
- It prevents anomalies: a change that reaches only some copies, a fact that can't be stored without another, and one that's lost when a row is deleted.
- First normal form: one value in each field. Second: every column depends on the whole key. Third: on nothing but the key.
- Denormalizing stores a fact twice to make reads faster. Every write then has to update the copies, at once or a little later.
- Do it after measuring, when an index isn't enough.
- A price saved with an order isn't a repetition. It's what the customer paid, and it must not change.

</details>
