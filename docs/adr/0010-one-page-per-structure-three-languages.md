# 0010: One page per data structure, with the code in three languages

Status: Accepted (2026-12-23)

## Context

Clement wants to learn data structures and algorithms in a way that shows how to build each one yourself, in more than one way. The page should switch between TypeScript, Java and Python without losing your place, and use the latest stable version of each. Hosting has to stay free, so there's no server to run Java or Python on.

Pages like these go wrong in two ways. The explanation gets written three times and the copies drift apart, or the code on the page is something nobody has run.

## Decision

- The explanation, the costs and the notes on each build are written once. Only the code and one section, "In Java" for example, change with the language. That section covers what the language has built in, or the closest thing when it has nothing.
- All three versions of a build share one `output.txt`. `pnpm dsa:check` runs each version and fails if it prints anything else, so the three really do the same thing.
- `web/src/dsa/languages.ts` names the release each language is written for: TypeScript 7.1, Java 27 and Python 3.15 today. The check refuses to run on any other, so the version on the page is the version that was used. When a new stable version comes out, change it there and in CI.
- "Latest stable" includes Java releases without long-term support. Java 27 is one.
- TypeScript examples run in the browser, as in Lessons. Java and Python examples are read-only and show what CI saw them print.
- The language is part of the address, `#/dsa/queue/java`, and the last choice is remembered.

## Consequences

- Python could run in the browser through Pyodide for free. We left it out because it's a download of several megabytes and it's a Python version behind (3.14). It's worth another look when it catches up.
- The repo has two TypeScript compilers. TypeScript 7 has no compiler API like the one in 6, and the site uses that API to check code in the browser and ESLint needs it too. So `typescript` stays on 6, and 7 is installed as `typescript-latest`. The `tsc` command is version 7.
- A new language means writing every example and every language section again before it can go live. The types and the check make sure none is missing.
