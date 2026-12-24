# 0031: An incident can run on PostgreSQL and show its query plans

Status: Accepted (2026-12-24)

## Context

Finding out why a query is slow is everyday work, and the evidence for it is the database's own query plan. [0013](0013-production-incidents.md) asks for evidence that the running code left behind, so a plan can't be typed by hand. Incidents used SQLite until now, and its plans say very little about how much was read.

A real database also brings two problems: it needs a server wherever incidents are recorded, and its timings are different on every run, while a Recording has to come out the same each time.

| Option                          | Why it's good                             | What it costs                                                      |
| ------------------------------- | ----------------------------------------- | ------------------------------------------------------------------ |
| A PostgreSQL service in CI      | The one the lessons already use           | A server to set up before anyone can record or check an incident   |
| PGlite, PostgreSQL built for JS | The real planner and executor, in process | A 27 MB development dependency, and about a second for it to start |
| SQLite                          | Nothing new                               | Plans that don't show the difference between reading and filtering |

## Decision

- An incident that needs PostgreSQL runs on PGlite, inside its own Node process. It's only used for recording, never on the site.
- A Recording can hold query plans. Each one is what PostgreSQL printed for the query the shipped code sent, and the page shows both.
- Time isn't measured. Before each query the scenario empties the database's cache, and the simulated clock moves half a millisecond for each block the plan says it read. The player is told that number.
- Tests about speed count blocks, not milliseconds.

## Consequences

- Recording gives the same result on every computer, and `pnpm incidents:check` needs no setup.
- An incident with years of data takes about 20 seconds to check.
- What a page costs besides reading from disk isn't in its time. That's fine for a story about reading too much, and wrong for one about sorting or locks.
- A newer PGlite can come with a newer PostgreSQL that words its plans differently. The check then fails, and the incident has to be recorded and read again.
