> An **ORM** (object-relational mapper) is a library that maps the rows of a table to objects in a program, and writes the SQL that loads and saves them.

Without one, every query needs a few lines that [convert its rows into objects](/lessons/db-from-code), and in a large application many of those lines look the same. With an ORM, you describe each table once, and work with objects from then on.

In return, you no longer see the SQL. Much of the trouble with an ORM starts there, from a page that sends hundreds of queries to a change that's never saved. So before anything else, learn how to make it show you what it sends.

This lesson uses Drizzle in TypeScript, Hibernate in Java and SQLAlchemy in Python. An astronomy club writes down what its two telescopes looked at, and for how long:

```sql
create table telescope (
  id int generated always as identity primary key,
  name text not null
);
create table observation (
  id int generated always as identity primary key,
  telescope_id int not null references telescope,
  target text not null,
  minutes int not null
);
insert into telescope (name) values ('Iris'), ('Juno');
insert into observation (telescope_id, target, minutes) values
  (1, 'Saturn', 20),
  (1, 'Moon', 45),
  (2, 'Andromeda', 90);

select id, target, minutes from observation where target = 'Saturn';
```

```output
INSERT 2
INSERT 3
 id | target | minutes
----+--------+---------
 1  | Saturn | 20
```

Five minutes are missing from the observation of Saturn. This program loads it, adds them and saves it. It also prints every statement that it sends:

```ts
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { integer, pgTable, text } from 'drizzle-orm/pg-core';

const observation = pgTable('observation', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  target: text().notNull(),
  minutes: integer().notNull(),
});

const db = drizzle(process.env.DATABASE_URL ?? '', { logger: true });

await db.transaction(async (tx) => {
  const [saturn] = await tx.select().from(observation).where(eq(observation.target, 'Saturn'));
  if (!saturn) throw new Error('Nobody has looked at Saturn');
  await tx
    .update(observation)
    .set({ minutes: saturn.minutes + 5 })
    .where(eq(observation.id, saturn.id));
});
await db.$client.end();
```

```output
Query: begin
Query: select "id", "target", "minutes" from "observation" where "observation"."target" = $1 -- params: ["Saturn"]
Query: update "observation" set "minutes" = $1 where "observation"."id" = $2 -- params: [25, 1]
Query: commit
```

```java
import jakarta.persistence.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

class ObservationLog {
  static void main() {
    var config = new HibernatePersistenceConfiguration("astronomy-club")
        .managedClass(Observation.class)
        .jdbcUrl(System.getenv("DATABASE_URL"))
        .showSql(true, false, false);
    try (var factory = config.createEntityManagerFactory()) {
      factory.runInTransaction(entities -> {
        var query = "from Observation where target = :target";
        var saturn = entities.createQuery(query, Observation.class)
            .setParameter("target", "Saturn")
            .getSingleResult();
        saturn.minutes += 5;
      });
    }
  }
}

@Entity
class Observation {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  Integer id;

  String target;
  int minutes;
}
```

```output
Hibernate: select o1_0.id,o1_0.minutes,o1_0.target from Observation o1_0 where o1_0.target=?
Hibernate: update Observation set minutes=?,target=? where id=?
```

```python
import os

from sqlalchemy import create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Observation(Base):
    __tablename__ = "observation"

    id: Mapped[int] = mapped_column(primary_key=True)
    target: Mapped[str]
    minutes: Mapped[int]


engine = create_engine(os.environ["DATABASE_URL"])


@event.listens_for(engine, "before_cursor_execute")
def print_sql(connection, cursor, statement, *_):
    print(statement)


with Session(engine) as session, session.begin():
    query = select(Observation).where(Observation.target == "Saturn")
    saturn = session.scalars(query).one()
    saturn.minutes += 5
```

```output
SELECT observation.id, observation.target, observation.minutes
FROM observation
WHERE observation.target = %(target_1)s::VARCHAR
UPDATE observation SET minutes=%(minutes)s::INTEGER WHERE observation.id = %(observation_id)s::INTEGER
```

All of that SQL comes from the description of the table and a condition. The values are parameters, as they should be. Look at the other two languages as well, because the libraries don't write the same SQL.

To see it in your own project, set `logger: true` in Drizzle, `echo=True` in SQLAlchemy, or `logging.level.org.hibernate.SQL=debug` in Spring Boot. Leave it on while you develop, and read it whenever you've written a new query. In production it's better off, because it slows a busy application down and can write personal data to your logs. Drizzle and SQLAlchemy print the values of the parameters too.

## Who saves a change

The program in TypeScript has a line that saves the change. The ones in Java and Python don't, and still send an `update`. There are two kinds of ORM, and this is what tells them apart:

- **Hibernate and SQLAlchemy keep track of the objects that they've loaded.** At the latest when the transaction commits, they send an `update` for each one that has changed. This is called a **unit of work**. You can't forget to save, but you can also save something that you only wanted to change for the page.
- **Drizzle and Prisma don't.** They return plain objects, and nothing is written until you call `update`.

All three programs share a problem, though. They read 20, add 5 themselves, and send 25. If somebody else adds 10 minutes in between, those are gone. That's a **lost update**, and an ORM doesn't prevent it unless you ask. When you only add to a number, let the database do it with `set minutes = minutes + 5`, which each of these libraries can send. For other changes, use a version column. [Lost updates](/lessons/db-lost-updates) explains both.

With Hibernate, it can even happen when two people edit different columns. It sets every column of the row, also the ones that didn't change, so the second person's `update` writes an old value back over the first one's change. With `@DynamicUpdate` on the class, it only sets the columns that did change.

## Count the queries

This program lists what each telescope has seen:

```ts
import { asc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { integer, pgTable, text } from 'drizzle-orm/pg-core';

const telescope = pgTable('telescope', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
});

const observation = pgTable('observation', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  telescopeId: integer('telescope_id').notNull(),
  target: text().notNull(),
});

const db = drizzle(process.env.DATABASE_URL ?? '', { logger: true });

for (const { id, name } of await db.select().from(telescope).orderBy(asc(telescope.name))) {
  const seen = await db
    .select({ target: observation.target })
    .from(observation)
    .where(eq(observation.telescopeId, id))
    .orderBy(asc(observation.id));
  console.log(`${name}: ${seen.map(({ target }) => target).join(', ')}`);
}
await db.$client.end();
```

```output
Query: select "id", "name" from "telescope" order by "telescope"."name" asc
Query: select "target" from "observation" where "observation"."telescope_id" = $1 order by "observation"."id" asc -- params: [1]
Iris: Saturn, Moon
Query: select "target" from "observation" where "observation"."telescope_id" = $1 order by "observation"."id" asc -- params: [2]
Juno: Andromeda
```

```java
import jakarta.persistence.*;
import java.util.List;
import java.util.stream.Collectors;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

class NightReport {
  static void main() {
    var config = new HibernatePersistenceConfiguration("astronomy-club")
        .managedClasses(Telescope.class, Observation.class)
        .jdbcUrl(System.getenv("DATABASE_URL"))
        .showSql(true, false, false);
    try (var factory = config.createEntityManagerFactory()) {
      factory.runInTransaction(entities -> {
        var query = entities.createQuery("from Telescope order by name", Telescope.class);
        for (var telescope : query.getResultList()) {
          var seen = telescope.observations.stream()
              .map(observation -> observation.target)
              .collect(Collectors.joining(", "));
          IO.println(telescope.name + ": " + seen);
        }
      });
    }
  }
}

@Entity
class Telescope {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  Integer id;

  String name;

  @OneToMany
  @JoinColumn(name = "telescope_id")
  @OrderBy("id")
  List<Observation> observations;
}

@Entity
class Observation {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  Integer id;

  String target;
}
```

```output
Hibernate: select t1_0.id,t1_0.name from Telescope t1_0 order by t1_0.name
Hibernate: select o1_0.telescope_id,o1_0.id,o1_0.target from Observation o1_0 where o1_0.telescope_id=? order by o1_0.id
Iris: Saturn, Moon
Hibernate: select o1_0.telescope_id,o1_0.id,o1_0.target from Observation o1_0 where o1_0.telescope_id=? order by o1_0.id
Juno: Andromeda
```

```python
import os

from sqlalchemy import ForeignKey, create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Telescope(Base):
    __tablename__ = "telescope"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    observations: Mapped[list["Observation"]] = relationship(order_by="Observation.id")


class Observation(Base):
    __tablename__ = "observation"

    id: Mapped[int] = mapped_column(primary_key=True)
    telescope_id: Mapped[int] = mapped_column(ForeignKey("telescope.id"))
    target: Mapped[str]


engine = create_engine(os.environ["DATABASE_URL"])


@event.listens_for(engine, "before_cursor_execute")
def print_sql(connection, cursor, statement, *_):
    print(statement)


with Session(engine) as session:
    for telescope in session.scalars(select(Telescope).order_by(Telescope.name)):
        seen = ", ".join(observation.target for observation in telescope.observations)
        print(f"{telescope.name}: {seen}")
```

```output
SELECT telescope.id, telescope.name
FROM telescope ORDER BY telescope.name
SELECT observation.id, observation.telescope_id, observation.target
FROM observation
WHERE %(param_1)s::INTEGER = observation.telescope_id ORDER BY observation.id
Iris: Saturn, Moon
SELECT observation.id, observation.telescope_id, observation.target
FROM observation
WHERE %(param_1)s::INTEGER = observation.telescope_id ORDER BY observation.id
Juno: Andromeda
```

There are two telescopes and three queries: one for the list, and one more for each telescope. With 200 telescopes, it would be 201. That's the **N+1 query problem**, and it's a common reason why a page is slow in production and was fast during development.

In TypeScript, you can see it in the code, because there's a query inside the loop. In Java and Python, there isn't. The query is sent when the loop touches `telescope.observations`, which is called **lazy loading**. That's why it's easier to find in the log than in the code.

Lazy loading also needs an open session. If you return a telescope from the code that loaded it, and touch its observations after the session has closed, you get an error: `LazyInitializationException` in Hibernate, and `DetachedInstanceError` in SQLAlchemy. The fix is the same as for the extra queries, which is to load what you need at the start.

If you ask for it, all of them can load the telescopes with their observations in one or two queries:

- **Drizzle:** a `leftJoin`, or `with` in its relational queries. In Prisma, it's `include`.
- **Hibernate:** `join fetch` in the query.
- **SQLAlchemy:** `selectinload` in the query's `options`, which sends a second query for the observations of up to 500 telescopes at a time.

[The N+1 query problem](/lessons/spring-fetching) compares the ways to do that. Its code is in Java, but the reasoning is the same for every ORM.

## When to write the SQL yourself

An ORM is good at loading and saving single objects, and at queries with a few conditions. Write the SQL yourself when:

- **you'd load many rows only to calculate something.** A total for a report is one row, if the database adds it up.
- **you change many rows by the same rule.** One `update` with a `where` replaces a loop that sends one for each object.
- **the query is easier to read in SQL,** such as one with a [window function](/lessons/db-window-functions).

You don't need a second library for that, because an ORM also sends SQL that you've written. Here, the club wants to know how its observing time is divided between the telescopes, without the observations under half an hour:

```ts
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';

const db = drizzle(process.env.DATABASE_URL ?? '');
const shortest = 30;

const { rows } = await db.execute<{ name: string; percent: number }>(sql`
  select t.name, (100 * sum(o.minutes) / sum(sum(o.minutes)) over ())::int as percent
  from telescope t
  join observation o on o.telescope_id = t.id
  where o.minutes >= ${shortest}
  group by t.name
  order by percent desc
`);
for (const { name, percent } of rows) console.log(`${name}: ${percent}%`);
await db.$client.end();
```

```java
import org.hibernate.jpa.HibernatePersistenceConfiguration;

record Share(String name, int percent) {}

void main() {
  var sql =
      """
      select t.name, (100 * sum(o.minutes) / sum(sum(o.minutes)) over ())::int as percent
      from telescope t
      join observation o on o.telescope_id = t.id
      where o.minutes >= :shortest
      group by t.name
      order by percent desc
      """;
  var config = new HibernatePersistenceConfiguration("astronomy-club")
      .jdbcUrl(System.getenv("DATABASE_URL"));
  try (var factory = config.createEntityManagerFactory();
      var entities = factory.createEntityManager()) {
    var query = entities.createNativeQuery(sql, Share.class).setParameter("shortest", 30);
    for (var share : query.getResultList()) {
      IO.println(share.name() + ": " + share.percent() + "%");
    }
  }
}
```

```python
import os

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

query = text("""
    select t.name, (100 * sum(o.minutes) / sum(sum(o.minutes)) over ())::int as percent
    from telescope t
    join observation o on o.telescope_id = t.id
    where o.minutes >= :shortest
    group by t.name
    order by percent desc
""")

with Session(create_engine(os.environ["DATABASE_URL"])) as session:
    for name, percent in session.execute(query, {"shortest": 30}):
        print(f"{name}: {percent}%")
```

```output
Juno: 67%
Iris: 33%
```

The limit of 30 minutes is still a parameter. In Drizzle, that's easy to misread, because `${shortest}` looks like a value that's put into a string. `sql` is a tag in front of the template literal, and it makes the value a parameter. Without the tag, you'd have an opening for [SQL injection](/lessons/db-sql-injection).

There's one trap when you mix the two. If your own SQL changes rows that Hibernate or SQLAlchemy has already loaded, the objects keep the old values. Loading them again with a query doesn't help, because you get the same objects back, unchanged. Send your SQL first, or call `refresh` on the object.

## Explain it

Answer out loud before you open the points: **what does an ORM do for you, what can go wrong with it, and when do you write the SQL yourself?**

<details>
<summary>What a good answer covers</summary>

- It maps rows to objects, and writes the SQL that loads and saves them.
- Some track the objects that they've loaded and save every change at the commit, such as Hibernate and SQLAlchemy. Others only write when you tell them to, such as Drizzle and Prisma.
- If you add to a number in the program and save the result, another person's change can get lost. Let the database add, or use a version column.
- A common problem is N+1: one query for a list, and one more for each item in it. You find it in the log of the SQL, and load the related rows together instead.
- Write the SQL yourself for reports, for changes to many rows, and for queries that the ORM makes harder to read. The values stay parameters.

</details>
