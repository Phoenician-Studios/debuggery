> A **database driver** is a library that sends SQL from a program to a database, and converts the rows that come back into values of the program's language.

Frameworks and ORMs use a driver too, even when they write the SQL for you. When one of them surprises you, the reason is often a level below, in the connection, the parameters or the types. Once you've used a driver directly, you know where to look.

The members of a beekeepers' club keep their hives on a few shared meadows, and they write down every harvest of honey. This is their table, and a query that finds the harvests from one meadow:

```sql
create table harvest (
  id int generated always as identity primary key,
  hive int not null,
  meadow text not null,
  kilos numeric(5, 1) not null
);
insert into harvest (hive, meadow, kilos) values
  (4, 'Hilltop', 12.5),
  (7, 'Hilltop', 18.0),
  (9, 'Riverside', 9.5),
  (2, 'Old Orchard', 14.0);

select hive, kilos from harvest where meadow = 'Hilltop' order by kilos desc;
```

```output
INSERT 4
 hive | kilos
------+-------
 7    | 18.0
 4    | 12.5
```

The program below runs the same query for any meadow. It uses a widely used PostgreSQL driver in each language, which is `pg` (node-postgres) in TypeScript, PostgreSQL's JDBC driver in Java, and `psycopg` 3 in Python. (Its older version, `psycopg2`, is still in use and works differently in a few places. For example, it quotes the values and puts them into the SQL itself before it sends anything.)

```ts
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

interface Harvest {
  hive: number;
  kilos: string;
}

async function harvestsAt(meadow: string): Promise<Harvest[]> {
  const { rows } = await pool.query<Harvest>(
    'select hive, kilos from harvest where meadow = $1 order by kilos desc',
    [meadow],
  );
  return rows;
}

for (const { hive, kilos } of await harvestsAt('Hilltop')) {
  console.log(`Hive ${hive}: ${kilos} kg`);
}
await pool.end();
```

```java
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.sql.SQLException;
import javax.sql.DataSource;

record Harvest(int hive, BigDecimal kilos) {}

List<Harvest> harvestsAt(String meadow, DataSource pool) throws SQLException {
  var sql = "select hive, kilos from harvest where meadow = ? order by kilos desc";
  try (var connection = pool.getConnection();
      var statement = connection.prepareStatement(sql)) {
    statement.setString(1, meadow);
    var harvests = new ArrayList<Harvest>();
    try (var rows = statement.executeQuery()) {
      while (rows.next()) {
        harvests.add(new Harvest(rows.getInt("hive"), rows.getBigDecimal("kilos")));
      }
    }
    return harvests;
  }
}

void main() throws SQLException {
  var config = new HikariConfig();
  config.setJdbcUrl(System.getenv("DATABASE_URL"));
  try (var pool = new HikariDataSource(config)) {
    for (var harvest : harvestsAt("Hilltop", pool)) {
      IO.println("Hive " + harvest.hive() + ": " + harvest.kilos() + " kg");
    }
  }
}
```

```python
import os
from dataclasses import dataclass
from decimal import Decimal

from psycopg.rows import class_row
from psycopg_pool import ConnectionPool


@dataclass
class Harvest:
    hive: int
    kilos: Decimal


def harvests_at(meadow: str, pool: ConnectionPool) -> list[Harvest]:
    with pool.connection() as connection:
        cursor = connection.cursor(row_factory=class_row(Harvest))
        cursor.execute(
            "select hive, kilos from harvest where meadow = %s order by kilos desc",
            [meadow],
        )
        return cursor.fetchall()


with ConnectionPool(os.environ["DATABASE_URL"]) as pool:
    for harvest in harvests_at("Hilltop", pool):
        print(f"Hive {harvest.hive}: {harvest.kilos} kg")
```

```output
Hive 7: 18.0 kg
Hive 4: 12.5 kg
```

Switch to the other languages as well, even if you only work in one. The SQL is almost the same in all three, and so are the four steps around it:

1. **Get a connection.** Opening one takes time, so the program keeps a few of them open in a **connection pool**, and borrows one for each query. Create the pool once, when the program starts. A new pool for every request can open even more connections than no pool at all. (The Spring Track has a lesson on [how many connections it needs](/lessons/spring-connection-pools), and the calculation is the same in every language.)
2. **Send the query and the value.** The SQL has a placeholder where the meadow belongs.
3. **Convert each row into an object,** with a name and a type for each column.
4. **Return the connection,** also after an error. The `try (...)` in Java and the `with` in Python do that at the end of the block, and in TypeScript, `pool.query` does it by itself. If code borrows a connection and never returns it, that's a **connection leak**. After enough of them, the pool is empty and the whole application waits.

The address of the database, with its password, comes from an environment variable. That keeps it out of the code, and lets the same program use another database in tests.

## Values stay out of the SQL

The placeholder is `$1`, `?` or `%s`, depending on the driver. The value next to it travels to the database separately, and that's what [prevents SQL injection](/lessons/db-sql-injection). It also saves you from formatting dates and doubling quotes by yourself. In Python, `%s` looks like the formatting of strings, but it isn't. If you put the value into the text with `%` or an f-string, the protection is gone.

One placeholder stands for exactly one value. That makes a list of values awkward, because `where meadow in ($1)` compares each meadow with the list as a whole. PostgreSQL has a type for lists, the **array**, so you can send all of them as one value and compare with `= any(...)`. Here, a member selects the meadows for a report. To keep the code short, the versions in Java and Python open a single connection from now on, which is fine for a script.

```ts
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const selected = ['Hilltop', 'Old Orchard'];

const { rows } = await pool.query<{ meadow: string; kilos: string }>(
  `select meadow, sum(kilos) as kilos
   from harvest
   where meadow = any($1)
   group by meadow
   order by meadow`,
  [selected],
);
for (const { meadow, kilos } of rows) console.log(`${meadow}: ${kilos} kg`);
await pool.end();
```

```java
import java.sql.DriverManager;
import java.sql.SQLException;

void main() throws SQLException {
  String[] selected = {"Hilltop", "Old Orchard"};
  var sql =
      """
      select meadow, sum(kilos) as kilos
      from harvest
      where meadow = any(?)
      group by meadow
      order by meadow
      """;
  try (var connection = DriverManager.getConnection(System.getenv("DATABASE_URL"));
      var statement = connection.prepareStatement(sql)) {
    statement.setArray(1, connection.createArrayOf("text", selected));
    try (var rows = statement.executeQuery()) {
      while (rows.next()) {
        IO.println(rows.getString("meadow") + ": " + rows.getBigDecimal("kilos") + " kg");
      }
    }
  }
}
```

```python
import os

import psycopg

selected = ["Hilltop", "Old Orchard"]
sql = """
    select meadow, sum(kilos) as kilos
    from harvest
    where meadow = any(%s)
    group by meadow
    order by meadow
"""

with psycopg.connect(os.environ["DATABASE_URL"]) as connection:
    for meadow, kilos in connection.execute(sql, [selected]):
        print(f"{meadow}: {kilos} kg")
```

```output
Hilltop: 30.5 kg
Old Orchard: 14.0 kg
```

An empty list works too and finds nothing, while `in ()` is a syntax error. MySQL has no arrays, so there the program writes a placeholder for each value, as in `in (?, ?)`.

The database adds up the kilos here, so two rows arrive and not every harvest. If SQL can filter, count or add something up, let the database do it, so that only the result has to travel.

## What the values turn into

A column has a type in the database, and the driver converts each value to a type of your language. Text and small numbers arrive as you'd expect. These cause bugs:

- **In JavaScript, `numeric` and `bigint` arrive as strings.** A `number` can't hold all of their values exactly, so `pg` doesn't convert them. `count(*)` is a `bigint` and `sum` of a `numeric` is a `numeric`, so with a total of 12.5, `total + 1` is `'12.51'`. If you know that the numbers are small, convert them with `Number(...)`, or in the query with `count(*)::int`. For money, keep the string or use a library for decimals.
- **In Python, `numeric` arrives as a `Decimal`,** which is exact and doesn't mix with `float`. `kilos * 1.2` raises a `TypeError`, and `kilos * Decimal("1.2")` works. Java has `BigDecimal` for the same purpose, and there you calculate with its methods.
- **In Java, a number that's `null` can arrive as 0.** An `int` can't be `null`, so `getInt` returns 0 for it. `getObject("hive", Integer.class)` returns `null`.
- **In JavaScript, a `date` can move to the day before.** `pg` makes it midnight in the time zone of the computer, and as soon as it's shown in UTC, that can be yesterday. Ask for the text with `picked_on::text`, because a day [isn't a moment](/lessons/dates).

In TypeScript, the type in `query<Harvest>` is only a claim. Nothing checks it when the program runs. If you write `kilos: number` there, the code compiles, and `kilos` is still a string.

## Find out what changed

An `insert`, `update` or `delete` goes through the same steps, and there are no rows to read unless you ask for them. Two questions come up again and again: which id did the new row get, and did the change find its row? `returning` answers the first, and the driver's count of changed rows the second:

```ts
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function add(hive: number, meadow: string, kilos: string): Promise<number> {
  const { rows } = await pool.query<{ id: number }>(
    'insert into harvest (hive, meadow, kilos) values ($1, $2, $3) returning id',
    [hive, meadow, kilos],
  );
  const [harvest] = rows;
  if (!harvest) throw new Error('The insert returned no id');
  return harvest.id;
}

async function correct(id: number, kilos: string): Promise<number> {
  const sql = 'update harvest set kilos = $1 where id = $2';
  const { rowCount } = await pool.query(sql, [kilos, id]);
  return rowCount ?? 0;
}

const id = await add(9, 'Riverside', '11.0');
console.log(`Saved as harvest ${id}`);
console.log(`Harvest ${id}: ${await correct(id, '10.5')} row changed`);
console.log(`Harvest 99: ${await correct(99, '10.5')} rows changed`);
await pool.end();
```

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

int add(int hive, String meadow, BigDecimal kilos, Connection connection) throws SQLException {
  var sql = "insert into harvest (hive, meadow, kilos) values (?, ?, ?) returning id";
  try (var statement = connection.prepareStatement(sql)) {
    statement.setInt(1, hive);
    statement.setString(2, meadow);
    statement.setBigDecimal(3, kilos);
    try (var rows = statement.executeQuery()) {
      rows.next();
      return rows.getInt("id");
    }
  }
}

int correct(int id, BigDecimal kilos, Connection connection) throws SQLException {
  var sql = "update harvest set kilos = ? where id = ?";
  try (var statement = connection.prepareStatement(sql)) {
    statement.setBigDecimal(1, kilos);
    statement.setInt(2, id);
    return statement.executeUpdate();
  }
}

void main() throws SQLException {
  try (var connection = DriverManager.getConnection(System.getenv("DATABASE_URL"))) {
    var id = add(9, "Riverside", new BigDecimal("11.0"), connection);
    IO.println("Saved as harvest " + id);

    var kilos = new BigDecimal("10.5");
    IO.println("Harvest " + id + ": " + correct(id, kilos, connection) + " row changed");
    IO.println("Harvest 99: " + correct(99, kilos, connection) + " rows changed");
  }
}
```

```python
import os
from decimal import Decimal

import psycopg


def add(hive: int, meadow: str, kilos: Decimal, connection: psycopg.Connection) -> int:
    row = connection.execute(
        "insert into harvest (hive, meadow, kilos) values (%s, %s, %s) returning id",
        [hive, meadow, kilos],
    ).fetchone()
    return row[0]


def correct(harvest_id: int, kilos: Decimal, connection: psycopg.Connection) -> int:
    sql = "update harvest set kilos = %s where id = %s"
    return connection.execute(sql, [kilos, harvest_id]).rowcount


with psycopg.connect(os.environ["DATABASE_URL"]) as connection:
    new_id = add(9, "Riverside", Decimal("11.0"), connection)
    print(f"Saved as harvest {new_id}")

    kilos = Decimal("10.5")
    print(f"Harvest {new_id}: {correct(new_id, kilos, connection)} row changed")
    print(f"Harvest 99: {correct(99, kilos, connection)} rows changed")
```

```output
Saved as harvest 5
Harvest 5: 1 row changed
Harvest 99: 0 rows changed
```

There's no harvest 99. The update ran without an error, and it changed nothing, because no row matched its `where`. A program that ignores the count would tell the member that the weight is corrected. In a web API, 0 rows often means `404 Not Found`. More than one row, when you look for an id, means that the `where` is wrong.

The versions also differ in when the change is saved. `pg` and JDBC save each statement by itself, which is called **autocommit**, unless you start a transaction. `psycopg` starts one with the first statement, and the `with` block saves it at the end. If you open a connection there without `with` and never call `commit`, nothing is saved. What belongs together in one is explained in [Transactions](/lessons/db-transactions).

## Explain it

Answer out loud before you open the points: **your code runs a query for a customer's orders. What happens between that call and the list of objects that comes back?**

<details>
<summary>What a good answer covers</summary>

- A database driver sends the SQL, over a connection that's borrowed from a pool.
- The SQL has placeholders, and the values travel separately, which prevents SQL injection.
- The database filters, sorts and adds up, so only the result comes back.
- The driver converts the values to types of the language. Know the exceptions, such as `numeric` and `bigint`, which are strings in JavaScript.
- The connection goes back to the pool, also after an error. Otherwise it leaks, and the pool runs empty.

</details>
