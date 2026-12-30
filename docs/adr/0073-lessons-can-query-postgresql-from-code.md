# 0073: Lessons can query PostgreSQL from code in every language

Status: Accepted (2026-12-29)

Adds to [0069](0069-a-lesson-can-change-only-its-code.md), and departs from it on one point: the TypeScript in these lessons doesn't run on the page.

## Context

The lessons on SQL stop at the query. At work, most queries are sent by a program, and that has questions of its own: where the connection comes from, how values get into the query, what arrives for a `numeric`, and what happens to a transaction when the code throws. The answers are the same in TypeScript, Java and Python, and the code isn't, so these lessons have the format of 0069.

Until now, the examples in that format ran without a database and without any packages.

## Decision

- A lesson in "SQL and databases" can have its examples in every language. An example in SQL stays one of its own in it, whatever language the reader has chosen.
- Code in TypeScript, Java and Python works with the tables of the SQL example before it. `pnpm lessons:check` gives each version a new database and fills it with that SQL, so the page always shows the data that the code finds, and a version that changes rows can't disturb another. An example without SQL before it is refused.
- The code finds the database in `DATABASE_URL`, as it could in production.
- It uses the libraries that people use at work: node-postgres, PostgreSQL's JDBC driver with the HikariCP pool, and psycopg 3. Their versions are pinned in `package.json` and in `tools/lessons/support/database`, and Dependabot updates them.
- The page says that the code needs a database and is there to read. The browser could run PostgreSQL, as it does for a Problem in SQL ([0070](0070-problems-in-sql-run-on-postgresql.md)), but not a driver, which needs a network connection. We don't want to show code that only looks like the real thing.

We considered a hidden block for the tables. Then the reader would see results from data that isn't on the page.

## Consequences

- An example costs even more work than one without a database, so a lesson should need three or four at most.
- The check downloads the libraries for Java and Python, and starts each version on its own. An example that doesn't end within a minute is stopped and reported, because it has usually left a connection open.
