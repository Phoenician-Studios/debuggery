> **Transaction demarcation** is the practice of marking in code where a transaction begins and where it ends, with a commit or a rollback.

In SQL, a [transaction](/lessons/db-transactions) begins with `begin` and ends with `commit`. In a program, an error can leave the function anywhere between the two, so the code around the statements has to make sure that every way out ends the transaction.

A sauna sells passes for ten visits. When a guest comes in, the program saves the visit and takes one off the pass, so it needs both statements or neither. A `check` keeps the number of visits from going below zero:

```sql
create table pass (
  id int primary key,
  visits_left int not null check (visits_left >= 0)
);
create table visit (
  id int generated always as identity primary key,
  pass_id int not null references pass,
  went_out timestamptz
);
insert into pass values (1, 4), (2, 0);

select id, visits_left from pass order by id;
```

```output
INSERT 2
 id | visits_left
----+-------------
 1  | 4
 2  | 0
```

Pass 2 is used up. This program tries to let somebody in with each of the two:

```ts
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const checkViolation = '23514';

async function inTransaction(work: (client: pg.PoolClient) => Promise<void>): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    await work(client);
    await client.query('commit');
  } catch (error) {
    // If the connection is gone, this fails too. The first error is the one to report.
    await client.query('rollback').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

const letIn = (passId: number) =>
  inTransaction(async (client) => {
    await client.query('insert into visit (pass_id) values ($1)', [passId]);
    await client.query('update pass set visits_left = visits_left - 1 where id = $1', [passId]);
  });

for (const passId of [1, 2]) {
  try {
    await letIn(passId);
    console.log(`Pass ${passId}: come in`);
  } catch (error) {
    if (!(error instanceof pg.DatabaseError) || error.code !== checkViolation) throw error;
    console.log(`Pass ${passId}: no visits left`);
  }
}

const { rows } = await pool.query<{ visits: number }>('select count(*)::int as visits from visit');
console.log(`Visits saved: ${rows[0]?.visits}`);
await pool.end();
```

```java
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.sql.Connection;
import java.sql.SQLException;
import javax.sql.DataSource;

static final String CHECK_VIOLATION = "23514";

interface Work {
  void run(Connection connection) throws SQLException;
}

void inTransaction(DataSource pool, Work work) throws SQLException {
  try (var connection = pool.getConnection()) {
    connection.setAutoCommit(false);
    try {
      work.run(connection);
      connection.commit();
    } catch (Exception e) {
      rollBack(connection, e);
      throw e;
    }
  }
}

void rollBack(Connection connection, Exception reason) {
  try {
    connection.rollback();
  } catch (SQLException e) {
    // The connection is gone. The first error is the one to report.
    reason.addSuppressed(e);
  }
}

void letIn(int passId, DataSource pool) throws SQLException {
  inTransaction(pool, connection -> {
    execute("insert into visit (pass_id) values (?)", passId, connection);
    execute("update pass set visits_left = visits_left - 1 where id = ?", passId, connection);
  });
}

void execute(String sql, int passId, Connection connection) throws SQLException {
  try (var statement = connection.prepareStatement(sql)) {
    statement.setInt(1, passId);
    statement.executeUpdate();
  }
}

void main() throws SQLException {
  var config = new HikariConfig();
  config.setJdbcUrl(System.getenv("DATABASE_URL"));
  try (var pool = new HikariDataSource(config)) {
    for (var passId : List.of(1, 2)) {
      try {
        letIn(passId, pool);
        IO.println("Pass " + passId + ": come in");
      } catch (SQLException e) {
        if (!CHECK_VIOLATION.equals(e.getSQLState())) throw e;
        IO.println("Pass " + passId + ": no visits left");
      }
    }

    try (var connection = pool.getConnection();
        var statement = connection.prepareStatement("select count(*) from visit");
        var rows = statement.executeQuery()) {
      rows.next();
      IO.println("Visits saved: " + rows.getInt(1));
    }
  }
}
```

```python
import os

from psycopg.errors import CheckViolation
from psycopg_pool import ConnectionPool


def let_in(pass_id: int, pool: ConnectionPool) -> None:
    with pool.connection() as connection:
        connection.execute("insert into visit (pass_id) values (%s)", [pass_id])
        connection.execute(
            "update pass set visits_left = visits_left - 1 where id = %s", [pass_id]
        )


with ConnectionPool(os.environ["DATABASE_URL"]) as pool:
    for pass_id in [1, 2]:
        try:
            let_in(pass_id, pool)
            print(f"Pass {pass_id}: come in")
        except CheckViolation:
            print(f"Pass {pass_id}: no visits left")

    with pool.connection() as connection:
        visits = connection.execute("select count(*) from visit").fetchone()[0]
        print(f"Visits saved: {visits}")
```

```output
Pass 1: come in
Pass 2: no visits left
Visits saved: 1
```

With pass 2, the visit had already been inserted when the database refused the `update`. The rollback took it out again, so only the first visit is saved.

Compare the three versions. Each of them has the same parts:

- **One connection for the whole transaction.** It's borrowed at the start and returned at the end. In TypeScript, that means `client.query`, because `pool.query` may send each statement on a different connection.
- **A commit as the last step,** after everything else has worked.
- **A rollback for every error,** and not only for errors from the database. If the code itself has a bug after the first statement, half of the work must not stay either.
- **The error goes on to the caller,** who knows what to tell the guest. If the connection is gone, the rollback fails as well, and the first error is still the one that explains what happened. An **SQLSTATE** is a code with five characters that says what kind of error it is, and it's safer to compare than the text of the message. `23514` is a violated `check`.

Write that part once, and call it from everywhere. In Python, `psycopg` already has it: the `with` block commits at the end, and rolls back if an error leaves it. In Spring, it's [`@Transactional`](/lessons/spring-transactions), or a `TransactionTemplate` for a part of a method.

## Don't catch the error inside

It's tempting to handle an error right where it happens, write it to the log and go on. Inside a transaction, that goes wrong silently. After an error, PostgreSQL refuses every statement until the transaction ends or goes back to a savepoint, and it turns the `commit` into a rollback. None of the three drivers reports that as an error, so your code goes on as if everything had been saved. In MySQL, it goes wrong the other way: the `commit` saves everything except the statement that failed.

Let the error leave the function, and catch it around the whole transaction, as the example does. If you expect an error, such as a row that's already there, avoid it in the SQL with `on conflict do nothing`, or set a `savepoint` before the statement and go back to it.

## Try again when the database says so

Some errors come from bad timing, and the same code can succeed a moment later. Two are worth another try:

- **A serialization failure, `40001`.** At the strict [isolation levels](/lessons/db-isolation), the database ends a transaction when its result could be wrong because of another one that ran at the same time.
- **A deadlock, `40P01`.** Two transactions wait for each other, and the database ends one of them. How that happens, and how to avoid it, is in [Deadlocks](/lessons/db-deadlocks).

The sauna has room for three, and two doors. Before somebody comes in, the program counts who is inside. That rule is about several rows, so a `check` can't enforce it. If both doors count at the same time, both see a free place:

```sql
create table visit (
  id int generated always as identity primary key,
  guest text not null,
  went_out timestamptz
);
insert into visit (guest) values ('Mia'), ('Noah');

select count(*) as inside from visit where went_out is null;
```

```output
INSERT 2
 inside
--------
 2
```

At the level `serializable`, the database notices. In this program, Ben comes through the other door just after the count for Ana, and before she's in. That call to `letIn` borrows a connection of its own, as a second server would, so it's a separate transaction:

```ts
import { setTimeout } from 'node:timers/promises';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const maxTries = 3;

const canTryAgain = (error: unknown) =>
  error instanceof pg.DatabaseError && (error.code === '40001' || error.code === '40P01');

async function inTransaction<Result>(
  work: (client: pg.PoolClient) => Promise<Result>,
): Promise<Result> {
  for (let tries = 1; ; tries++) {
    const client = await pool.connect();
    try {
      await client.query('begin isolation level serializable');
      const result = await work(client);
      await client.query('commit');
      return result;
    } catch (error) {
      await client.query('rollback').catch(() => {});
      if (tries === maxTries || !canTryAgain(error)) throw error;
    } finally {
      client.release();
    }
    await setTimeout(Math.random() * 100 * tries);
  }
}

const otherDoor = ['Ben'];

const letIn = (guest: string): Promise<boolean> =>
  inTransaction(async (client) => {
    const inside = await countInside(client);
    console.log(`${guest}: ${inside} inside`);
    if (inside >= 3) return false;

    // At this moment, somebody comes through the other door.
    const next = otherDoor.pop();
    if (next) await letIn(next);

    await client.query('insert into visit (guest) values ($1)', [guest]);
    return true;
  });

async function countInside(client: pg.PoolClient): Promise<number> {
  const { rows } = await client.query<{ inside: number }>(
    'select count(*)::int as inside from visit where went_out is null',
  );
  return rows[0]?.inside ?? 0;
}

console.log((await letIn('Ana')) ? 'Ana is in' : 'Ana has to wait');
await pool.end();
```

```java
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.sql.Connection;
import java.sql.SQLException;
import javax.sql.DataSource;

static final int MAX_TRIES = 3;

interface Work<Result> {
  Result run(Connection connection) throws SQLException, InterruptedException;
}

boolean canTryAgain(SQLException e) {
  return "40001".equals(e.getSQLState()) || "40P01".equals(e.getSQLState());
}

<Result> Result inTransaction(DataSource pool, Work<Result> work)
    throws SQLException, InterruptedException {
  for (var tries = 1; ; tries++) {
    try (var connection = pool.getConnection()) {
      connection.setAutoCommit(false);
      connection.setTransactionIsolation(Connection.TRANSACTION_SERIALIZABLE);
      try {
        var result = work.run(connection);
        connection.commit();
        return result;
      } catch (Exception e) {
        rollBack(connection, e);
        throw e;
      }
    } catch (SQLException e) {
      if (tries == MAX_TRIES || !canTryAgain(e)) throw e;
    }
    Thread.sleep(ThreadLocalRandom.current().nextInt(100 * tries));
  }
}

void rollBack(Connection connection, Exception reason) {
  try {
    connection.rollback();
  } catch (SQLException e) {
    // The connection is gone. The first error is the one to report.
    reason.addSuppressed(e);
  }
}

final Deque<String> otherDoor = new ArrayDeque<>(List.of("Ben"));

boolean letIn(String guest, DataSource pool) throws SQLException, InterruptedException {
  return inTransaction(pool, connection -> {
    var inside = countInside(connection);
    IO.println(guest + ": " + inside + " inside");
    if (inside >= 3) return false;

    // At this moment, somebody comes through the other door.
    if (!otherDoor.isEmpty()) letIn(otherDoor.pop(), pool);

    try (var insert = connection.prepareStatement("insert into visit (guest) values (?)")) {
      insert.setString(1, guest);
      insert.executeUpdate();
    }
    return true;
  });
}

int countInside(Connection connection) throws SQLException {
  var sql = "select count(*) from visit where went_out is null";
  try (var statement = connection.prepareStatement(sql);
      var rows = statement.executeQuery()) {
    rows.next();
    return rows.getInt(1);
  }
}

void main() throws SQLException, InterruptedException {
  var config = new HikariConfig();
  config.setJdbcUrl(System.getenv("DATABASE_URL"));
  try (var pool = new HikariDataSource(config)) {
    IO.println(letIn("Ana", pool) ? "Ana is in" : "Ana has to wait");
  }
}
```

```python
import os
import random
import time
from collections.abc import Callable
from itertools import count

from psycopg import Connection
from psycopg.errors import DeadlockDetected, SerializationFailure
from psycopg_pool import ConnectionPool

MAX_TRIES = 3


def in_transaction[Result](
    pool: ConnectionPool, work: Callable[[Connection], Result]
) -> Result:
    for tries in count(1):
        try:
            with pool.connection() as connection:
                connection.execute("set transaction isolation level serializable")
                return work(connection)
        except (SerializationFailure, DeadlockDetected):
            if tries == MAX_TRIES:
                raise
        time.sleep(random.uniform(0, 0.1 * tries))


other_door = ["Ben"]


def let_in(guest: str, pool: ConnectionPool) -> bool:
    def work(connection: Connection) -> bool:
        sql = "select count(*) from visit where went_out is null"
        inside = connection.execute(sql).fetchone()[0]
        print(f"{guest}: {inside} inside")
        if inside >= 3:
            return False

        # At this moment, somebody comes through the other door.
        if other_door:
            let_in(other_door.pop(), pool)

        connection.execute("insert into visit (guest) values (%s)", [guest])
        return True

    return in_transaction(pool, work)


with ConnectionPool(os.environ["DATABASE_URL"]) as pool:
    print("Ana is in" if let_in("Ana", pool) else "Ana has to wait")
```

```output
Ana: 2 inside
Ben: 2 inside
Ana: 3 inside
Ana has to wait
```

Ana counted two people, and then her `insert` failed, because Ben had come in after her count. The whole transaction ran again, with a new count, and this time the program knew that the sauna was full.

That's the part to get right: **run the whole transaction again, from its first read.** The decision to let Ana in was based on a count that's no longer true. A program that only repeats the `insert` puts four people into a sauna for three.

The other parts matter as well:

- **Only for these errors.** A violated `check` fails the same way every time.
- **With a limit.** After three tries, the error goes to the caller. If that happens often, too many transactions want the same rows, and trying more often makes it worse.
- **After a short, random pause,** so that the same two don't meet again.
- **At `serializable` everywhere.** The database only compares transactions that use this level. If the other door used the default, nobody would have noticed Ben.

The doors could also wait for each other. If the sauna has a row in a table, every transaction can lock that row before it counts, as in [Lost updates](/lessons/db-lost-updates). That's often simpler when all of them compete for the same thing anyway.

You need the loop for `serializable` and `repeatable read`, and for transactions that can get into a deadlock. `@Transactional` and `psycopg` don't try again unless you add it.

## What a second try repeats

A rollback only undoes what happened in the database. If the function also sends an email or charges a card, the second try does it again, so call other services after the commit. When both have to happen, use an [outbox](/lessons/system-two-systems).

## When the connection drops

If the connection is lost during the commit, your code gets an error, but the commit may have worked and only the response didn't arrive. You can't tell from the error. Before you try again, check whether the row is there, or give each request an id that the database accepts only once, which is called an [idempotency key](/lessons/system-idempotency).

In TypeScript, a lost connection can also end the whole process. `pg` reports it as an `error` event, and Node.js stops a program when nobody listens to one. `pool.on('error', log)` covers the connections that wait in the pool, and `pool.on('connect', (client) => client.on('error', log))` the ones that are in use.

## Explain it

Answer out loud before you open the points: **your code runs three statements in a transaction, and the second one fails. What should the code do, and when would you try again?**

<details>
<summary>What a good answer covers</summary>

- All statements use the same connection, with a commit at the end and a rollback for every error.
- The error leaves the function. If you catch it inside and go on, the commit saves nothing, and the driver doesn't report it.
- Try again after a serialization failure (`40001`) or a deadlock (`40P01`), not after an error that will come back, such as a violated constraint.
- Run the whole transaction again, with its reads, a few times at most and after a random pause.
- Calls to other services wait until after the commit, because a rollback can't undo them and a second try repeats them.
- If the connection dropped during the commit, find out first whether it worked.

</details>
