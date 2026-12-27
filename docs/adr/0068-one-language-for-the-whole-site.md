# 0068: One language for the whole site, and solutions in Java and Python

Status: Accepted (2026-12-27)

Changes the last point of [0007](0007-other-languages-in-lessons-run-in-ci.md), which kept Problems in JavaScript and TypeScript. Adds to [0005](0005-player-code-runs-in-the-browser.md), [0059](0059-settings-have-one-page.md) and [0066](0066-languages-can-share-a-lesson.md).

## Context

The data structure pages and the lessons that share a text can switch between TypeScript, Java and Python, and save the choice. Problems had one solution, in TypeScript, so somebody who works in Java solved a Problem and then couldn't see how it's done in the language of their next interview.

Solving a Problem in Java or Python would need more than a solution. The player's code runs in their own browser ([0005](0005-player-code-runs-in-the-browser.md)), and neither language runs there by itself:

| Language | What could run it | What it costs                                                                                                              |
| -------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Python   | Pyodide           | A download of about 6.3 MB compressed, with Python 3.14, a version behind the lessons                                      |
| Java     | CheerpJ           | Free only when it's loaded from its maker's servers, so a third-party script. Hosting it ourselves may need a paid license |

## Decision

- There's one setting, "Your language". Every language switch on the site changes it, and a language that somebody chose on a data structure page before still counts.
- A Problem can have a solution in Java and Python, next to the one in TypeScript. They're there to read. The player still writes TypeScript, and the page says so.
- Each solution is what a good developer in that language would write, and not a translation of the TypeScript line by line. A note under it explains what's different in that language, if anything is.
- Each one has tests in its own language, with the same names as the Problem's own. `pnpm solutions:check` runs them in CI, on the versions that the data structure pages use.
- A Problem has both or neither. Some are about promises and timers in the browser, and only have a solution in TypeScript. The page tells a reader of Java or Python so.
- A Problem links to a lesson in the reader's language, if there is one. The address of a lesson still decides what it shows, as in 0066, so the setting only changes where our own links lead.
- Bug Hunt doesn't follow the setting. A Level is code to read, and reading a language you don't use is part of the practice.

We considered showing the three solutions one below the other. Whoever wants to compare them could, but everybody else would scroll past two languages they didn't ask for.

## Consequences

- The build's check for answers covers the new solutions and their notes, as [0048](0048-a-problems-page-starts-with-the-task.md) asks. The browser downloads a solution in Java or Python only when the reader opens it in that language.
- A new test for a Problem also needs a test in Java and in Python, and `pnpm solutions:check` fails until they're there.
- `approach.md` is read next to all three solutions, so it can't rely on a name that only one of them has. What's only true in one language goes in `languages/java.md`, for example, and is shown under the solution in that language.
- Built pages are the same for everybody, so a link to a lesson leads to the TypeScript one until the app takes over the page.
- Writing Java or Python on the site is still possible later. It needs a record of its own, for the download, the license and what the Runner has to do.
