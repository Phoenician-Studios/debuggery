# 0070: A Problem can be in SQL, and runs on PostgreSQL in the player's browser

Status: Accepted (2026-12-27)

Adds to [0005](0005-player-code-runs-in-the-browser.md) and [0068](0068-one-language-for-the-whole-site.md). Changes one point of [0031](0031-incidents-can-run-on-postgresql.md), which kept PGlite off the site.

## Context

The site has lessons about SQL, but nowhere to write a query and find out if it's right. Interviews ask for exactly that, and reading a query is much easier than writing one.

A query needs a database to run on:

| Option                | What speaks for it                        | What it costs                                                                                                                                                                          |
| --------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A PostgreSQL server   | Nothing to download                       | A server to pay for, and to protect from anything a visitor writes                                                                                                                     |
| SQLite in the browser | A small download, about 0.4 MB compressed | It isn't the database of the lessons. It has no type for a moment in time, for example, and it accepts a column that's missing from `group by`, which PostgreSQL answers with an error |
| PGlite in the browser | PostgreSQL 19, the same as in the lessons | A download of 5.7 MB compressed, and a second or two to start                                                                                                                          |

## Decision

- A Problem can be in SQL. The player writes one query, and tests compare its result with the expected one. The page says that it's PostgreSQL.
- It runs on PGlite, in a Worker in the player's browser. PostgreSQL is downloaded with the first run of the tests, and the page says how large it is before that. Somebody who only reads the page doesn't download it.
- The Worker still can't make requests ([0005](0005-player-code-runs-in-the-browser.md)). The page downloads PostgreSQL and hands it over, so no security policy had to change. The build checks that the rule in `_headers` covers this Worker too.
- The Worker stays between runs, because starting PostgreSQL takes longer than a query. A query that takes more than five seconds is stopped by ending its Worker. The next run starts another one with the files that the page still has.
- Every test starts with empty tables, the default settings and the time zone UTC, whatever the query before it did.
- The names of the columns don't count, and `3` equals `3.00`. The order of the rows does count, so the statement always says which order it wants. Right rows in the wrong order get a message of their own.
- A Problem in SQL has one solution. "Your language" doesn't change it.
- This is a trial with one Problem. More follow if people get along with this one.

## Consequences

- Nothing a player writes leaves their browser, and there's still no server to pay for.
- On a slow connection the first run takes a while: half a minute at 1.5 Mbit/s. After that, the browser usually has the files in its cache.
- A Problem can only ask for the right result. How long a query takes on a few rows in a browser says little about a real server, so speed is a subject for the follow-up question.
- `pnpm problems:check` runs the solution, the starter and every Near-miss on the same PostgreSQL, in Node.
- An update of PGlite can bring a newer PostgreSQL. The lessons should then move to that version too.
- The site is 5.7 MB larger. The build leaves out the uncompressed copies that PGlite's own code points to, because the Worker never asks for them.
