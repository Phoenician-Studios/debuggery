> **Normalization** is splitting data into tables so that each fact is stored in one place. The rules for it are called **normal forms**, and each one rules out a kind of problem.

A swimming school keeps its sign-ups in one table. A course has one day and one teacher, and a teacher has one phone number. A child can take several courses.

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

Somebody corrected the number where they saw it. Now the teacher has two, and the table can't say which is right. That's one of three **anomalies** that repeated facts cause:

- **Update:** a fact is changed in one row and not in the others.
- **Insertion:** a new course can't be saved until a child signs up for it.
- **Deletion:** when the last child leaves a course, its day and its teacher are gone too.

## What depends on what

If you know the course, you know the day. That's a **functional dependency**: the day depends on the course. Write them down first, and the tables follow from them.

- A child and a course together identify a sign-up.
- The course decides the day and the teacher.
- The teacher decides the phone number.

The rule to remember is that every other column depends on **the key, the whole key, and nothing but the key**. Each part of it is one of the normal forms.

| Form    | The rule                                                  | What breaks it here                          |
| ------- | --------------------------------------------------------- | -------------------------------------------- |
| **1NF** | Each field holds one value, and each row has a key        | A list such as `'Beginners, Diving'`         |
| **2NF** | 1NF, and nothing depends on only a part of the key        | The day depends on the course, not the child |
| **3NF** | 2NF, and no column outside the key depends on another one | The phone depends on the teacher             |

The steps come in that order. Move the day, the teacher and the phone to a table of courses, and you have the second form. The phone is still repeated for every course that Mr. Lund teaches, because it depends on the course only by way of the teacher. That's a **transitive dependency**. The third form moves the phone to a table of teachers.

Beyond these there's **Boyce-Codd normal form** (BCNF), a stricter version of the third, and there are a fourth and a fifth. In practice, a design in third normal form is what people mean by "normalized".

## The same data, split

Each thing gets a table of its own, and foreign keys connect them.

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

One update, and every sign-up shows the new number. "Lifesaving" exists before anybody has signed up for it.

`signup` connects children and courses. A child can take many courses and a course has many children, which is a **many-to-many** relationship. It always needs a table in between, often called a junction table. A one-to-many relationship, such as a teacher and their courses, only needs a foreign key on the side of the many.

The primary key of `signup` has an index that starts with `child`. To find everyone in a course quickly, add an [index](/#/lessons/db-indexes) on `course`.

The example uses names as keys to stay short. In a real design, give children, courses and teachers an `id`, because two children can be called Ana, and a name can change. Keep the rules on the real columns too. If `signup` gets an `id`, it still needs `unique (child_id, course_id)`, or the same child can sign up for a course twice.

## A copy that isn't a repetition

An order stores the price of each item, although the product has a price too. That isn't a mistake. The product's price is what it costs today, and the order's is what the customer paid. They're two different facts, and the second one must not change when the first does. The same goes for the address an invoice was sent to.

Ask yourself: if the original changes, should the copy change? If not, store the value. If it should, store a reference.

## When to go back

**Denormalization** is storing a fact twice on purpose, to make reading faster. For example, a post keeps the number of its comments, so that a list of fifty posts doesn't have to count them.

You pay for it with every write. Every one of them has to update the copies too: in the same transaction if they must always be right, or a little later if they may be behind for a moment. On a busy post, all new comments also wait for each other to change the same counter. A **materialized view** is a copy that the database makes from a query, and that it refreshes when you tell it to.

So start with a normalized design. If a query is too slow, look at [its plan](/#/lessons/db-query-plans) and add an index first. Joins on indexed keys are fast, and "joins are slow" isn't a reason by itself.

Tables for reports are often denormalized from the start. They're filled from the normalized ones, read all day, and never edited by hand.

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
