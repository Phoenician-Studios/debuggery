# Debuggery

Practice for the parts of coding AI is wearing down: reading, debugging, designing and reviewing code. It's at [debuggery.io](https://debuggery.io), free, with a GitHub or Google account to play. The lessons are open to everyone.

- **Bug Hunt**: find a real bug in a short program, on a map of stars.
- **Incidents**: something breaks on a live service, and you work from its logs, data and deploys to the cause.
- **Code review**: read a pull request, comment on what should be fixed, and approve it or request changes.
- **Labs**: repair a system design and watch a busy night play against it.
- **Learn**: Lessons from the basics up, data structures and algorithms in three languages, and Problems to write yourself.
- **Interview practice**: answer interview questions out loud, one at a time or as a whole system design interview, and get a plan for the days you have left.

**Bug Hunt** was the first game: read a short program and a bug report, spend Probes to see what really happened, then name the faulty line and fix it, by writing the fix on JavaScript and TypeScript Levels or picking one. Each Level is also a small real project you can fix in your own editor (the Workbench). See [GLOSSARY.md](GLOSSARY.md) for the terms and [docs/adr](docs/adr) for the decisions.

![Bug Hunt's map: a spiral galaxy where each star is a Level, with the same Levels listed beside it](docs/images/galaxy-map.webp)

## The home page

`web/src/landing/` is what everyone sees at `#/`: a button to the first bug beside a tiny one to try, and then a list of the sections. The map is at `#/bug-hunt`. [ADR 0062](docs/adr/0062-the-home-page-has-one-first-step.md) says what belongs on the page, and [ADR 0014](docs/adr/0014-a-home-page-before-the-map.md) why it isn't the map.

`web/src/continue/` is the page at `#/continue` that leads a player back to what they were doing (`pickUp.ts`), and greets them when they're signed in ([ADR 0082](docs/adr/0082-the-home-page-is-the-same-for-everyone.md)). Once `hasPlayed.ts` finds something in the browser, the button on the home page leads there.

Both are a `HeroPage` from `web/src/hero-page/`. Its `galaxy.webp` is a screenshot of the map without its labels, so take a new one when its look changes.

`tools/site-images/social-card.html` is the picture that a link to the site shows in a chat or a post. Open it in a browser to work on it. `pnpm images:draw` then writes it to `web/public/`, along with the icons, which come from `favicon.svg`.

## Addresses

`web/src/addresses/` knows every address the site has or had. `routeAt` says what's at one, `addressOf` gives the one to link to, and `placeOf` says which section it belongs to and what stands in for the page while it loads. A link in the code uses a helper from `hrefs.ts`, such as `problemHref(id)`.

For a new kind of page, add its screen to `Route` in `route.ts`. The type checker then asks for its address, its place and what `App.tsx` should draw. An address that stops being the one we link to stays in the list, because there are links to it elsewhere.

## The menu

The menu is Practice, Learn, Interviews, Progress and More. Practice opens the five sections with something to solve: Bug Hunt, Incidents, Code review, Problems and Labs. More has the pages about the site. `web/src/menu/sections.ts` lists the sections, and a new one goes there. `SiteHeader.tsx` has the links under More. [ADR 0060](docs/adr/0060-the-menu-follows-what-you-came-to-do.md) explains the menu, [docs/journeys.md](docs/journeys.md) follows four visitors through the site, and [ADR 0017](docs/adr/0017-a-map-to-explore-and-a-place-to-work.md) explains the colors.

On a computer the header stays at the top of pages to read or browse. Anything else that's pinned to the top of such a page starts at `var(--pinned-header)`, so that it ends up under the header.

## Settings

`#/settings` has the choices a player makes about the whole site. They stay in the browser. To add one:

1. Give it a module next to the feature it's about, with its storage key, a function to read it and one to save it. `web/src/learn/chosenDepth.ts` is an example. The key starts with `debuggery.`.
2. Add it to `web/src/settings/settings.ts` with a name, a sentence on what it changes, and its choices. The page shows it, and a reset leaves it alone.
3. Read it in a component with `useSaved` from `web/src/storage/`, and call `tellOthers` after saving it anywhere but on the settings page. Then a change shows up everywhere at once, in other tabs too.

[ADR 0059](docs/adr/0059-settings-have-one-page.md) says what belongs there and why.

## The workspace

`web/src/workspace/Workspace.tsx` lays out whatever there is to solve: a brief, the work and a desk to answer at. Wide screens have them side by side, a laptop has the desk and the brief in one column, and a phone has them all in one. Nothing that appears on the desk can move the work, so put anything that comes and goes there.

Above it, `web/src/list-nav/ListNav.tsx` has the way back to the list, Previous and Next, and a button that opens the whole list. Give it the list and the id of what's open. For a bug, `web/src/level-list/levelsAround.ts` decides which list that is ([ADR 0045](docs/adr/0045-previous-and-next-follow-the-list.md)).

## The galaxy map

Levels are Stars, grouped into Constellations by the kind of problem, inside one Galaxy per language. Solving a Level lights its Star. Every Galaxy with Levels is open from the start.

- **Adding a Level** needs no map work. Its language and topics decide its Constellation; the rules are in `web/src/galaxy/galaxies.ts`.
- **How the sky is drawn**: `web/src/galaxy/sky/` has one file per layer, and `skyRenderer.ts` puts them together. Progress becomes light in `lights.ts`.
- **Opening a new Galaxy** means giving it `languages` and `constellations` in the same file.
- **Checking that the map is smooth** on a phone or laptop: sign in as an [admin](#admin), open `#/admin` and run the test.

[ADR 0003](docs/adr/0003-levels-live-on-a-galaxy-map.md) explains why it works this way, and [ADR 0026](docs/adr/0026-every-galaxy-is-open.md) why nothing is locked.

## Problems and Learn

On the Problems page you write a function or a query yourself, and it runs against its tests in your browser. Lessons explain the ideas. With an account you can change and run the examples about JavaScript and TypeScript, debugging, math, system design, software architecture and AI engineering. The ones about HTML and CSS, Java, Python, Spring Boot, React, Angular and databases are there to read ([ADR 0007](docs/adr/0007-other-languages-in-lessons-run-in-ci.md)). [ADR 0005](docs/adr/0005-player-code-runs-in-the-browser.md) explains how the code runs and what that asks of the site's security headers.

While you type, `web/src/typecheck/` checks a Problem's code with TypeScript's own compiler, in a Worker that loads only when a Problem is open. `tools/typescript-libs/` packs the library declarations it needs, without their comments.

Each Problem lives in `problems/<id>/`:

| Path                                | What it is                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `problem.json`                      | Title, difficulty, Concepts, its Pattern, other names people search for, hints, one more for each test, and what each Near-miss gets wrong |
| `brief.md`, `approach.md`           | What to write, and the notes shown with the solution                                                                                       |
| `starter.ts`, `solution.ts`         | The code the player starts from, and one good answer                                                                                       |
| `visible.test.ts`, `hidden.test.ts` | The tests. The names of Hidden tests are shown, so write them for people                                                                   |
| `near-misses/<id>.ts`               | Believable wrong answers the tests have to catch                                                                                           |
| `java/`, `python/`                  | The solution in that language, and its tests                                                                                               |
| `languages/<language>.md`           | What's only true in TypeScript, Java or Python. Shown after the explanation                                                                |

The player writes TypeScript, and the solutions in Java and Python are there to compare with ([ADR 0068](docs/adr/0068-one-language-for-the-whole-site.md)). A Problem in TypeScript has both of them or neither. If it has neither, `typeScriptOnly` in its `problem.json` says why, for example because it's about timers in the browser. Write them the way a good developer in that language would, and give their tests the same names as the TypeScript ones. `tools/problems/solutions/differentTests.ts` lists the few that need another name, or that a language can't have. `pnpm solutions:check` runs them with the same versions of Java and Python as the lessons, or only one language with `pnpm solutions:check java`. `approach.md` is shown next to all three solutions, so what's only true in one language goes in `languages/`. Leave a file out if there's nothing to say. `no-repeats` is one of these.

A Problem with `"language": "sql"` in its `problem.json` is a query for PostgreSQL ([ADR 0070](docs/adr/0070-problems-in-sql-run-on-postgresql.md)). Its files end in `.sql` instead of `.ts`, and `tables.sql` creates the tables. `brief.md` shows those tables as they are, and says which order the rows have to be in. A test has a name, the rows to insert and the result to expect, written the way `psql` prints a table:

```sql
-- test: counts 0 for a station without any rides
insert into station values (1, 'Harbor');
-- expect:
--  name   | rides
-- --------+-------
--  Harbor | 0
```

The names of the columns don't count, and `3` equals `3.00`. Every test starts with empty tables, in UTC. `rides-in-june` is one of these. PostgreSQL itself comes from PGlite, and `tools/postgres/` puts its files on the site.

Each Lesson lives in `lessons/<id>/`, as `lesson.json` and `lesson.md`. Every code block needs an `output` block after it with exactly what it prints. A `walkthrough` block with a name in it shows that drawing from `web/src/lessons/drawings/`, and an `experiment` block shows that Experiment from `web/src/experiments/` ([ADR 0029](docs/adr/0029-lessons-can-have-experiments.md)). The Lesson's `track` decides the language: `tsx` for React, `java` for Java and Spring Boot, `python` for Python, `sql` for databases, and `ts` for the rest. Link to another Lesson as `/lessons/<id>`, and to any other page with a slash in front, as in `/#/problems`, because `#/...` only works from the home page. A test checks both.

A Lesson on something that TypeScript, Java and Python all have can share its text between them ([ADR 0066](docs/adr/0066-languages-can-share-a-lesson.md)). What's true in all three goes in `lessons/shared/<name>.md`, with an `in-language` block wherever a language has something of its own to say. Each of the three Lessons names that file in `sharedText`, and its `lesson.md` has a `## <part>` for every block, with the code, the output and the text. The page then has a switch between them. The build stops when a language is missing a part. `variables` is one of these.

When the text is the same in every language and only the code differs, write one Lesson with `"inEveryLanguage": true` in its `lesson.json` ([ADR 0069](docs/adr/0069-a-lesson-can-change-only-its-code.md)). Each example is a `ts`, a `java` and a `python` block, in that order, and then one `output` block, because all three print the same thing. If the difference between their outputs is what the example is about, give each version an `output` block of its own right after it ([ADR 0074](docs/adr/0074-versions-can-print-different-things.md)). Write each version the way somebody who works in that language would, and keep names from the code out of the text. The page has one address and one read mark, and `/lessons/<id>#java` opens it in Java.

A Lesson about SQL can have its examples in every language too, for queries that a program sends ([ADR 0073](docs/adr/0073-lessons-can-query-postgresql-from-code.md)). An `sql` block with its `output` is still an example of its own, and the code below it, up to the next one, works with its tables. Each version gets a new database with those tables, and finds it in the `DATABASE_URL` variable. The libraries it can use are in `package.json` and, for Java and Python, in `tools/lessons/support/database`.

Spring Boot examples, and Java ones with tests, are laid out like a project ([ADR 0040](docs/adr/0040-java-examples-can-have-several-files.md)). Give each class a block of its own with the file's name after the language, such as `java TrailController.java`, and write it the way you would for production. What only makes the example run, such as the application class or test data, goes in a last block marked `java hidden`. CI runs it, and the page leaves it out. There, `Requests` sends requests to the application and `Calls` calls its beans, and both print each call with its result, which is what the `output` block shows. Every part of a result has a label, such as `Response status:` or `Returned:`, so a reader never has to guess what a line is. JSON has one property per line. Leave out a header unless the lesson is about it, and use the same labels wherever a lesson shows a request and its response. `spring-rest` and `spring-transactions` have one of each.

React and Angular examples have a file for each component too ([ADR 0041](docs/adr/0041-react-examples-show-files-steps-and-changes.md)). The `tsx hidden` block, or `ts hidden` in Angular, opens the page with a function from `../page` and uses it: `await page.click('Refresh')`. Each step prints itself with what the page shows after it. A file that isn't on the page, such as a stand-in for the server, goes in a block with its name, `tsx hidden api.ts`, where `sent('GET /rooms')` prints a request. To change an example, add a `diff Inbox.tsx` block with an `output` block after it. Every part of the change has to fit one place in the file, with `@@` between the parts. An example that has a `*.test.tsx` or `*.spec.ts` file runs that with Vitest instead. `react-keys` has changes, and `react-testing` and `angular-testing` have tests.

An example about HTML and CSS is a page ([ADR 0042](docs/adr/0042-browser-examples-are-pages.md)). Give it a block for each file, such as `html park.html`, `css park.css` and `ts park.ts`, and write only what's inside the `<body>`, unless the lesson is about the `<head>`. The `ts hidden` block says what to measure after each step, with the functions in `tools/lessons/support/page/browser.ts`: `await open([width('Width of the card', '.card')], 500)` opens the page in a window 500 pixels wide. Say how wide the window is when a number depends on it, and set a margin or a size in the stylesheet on the page when the result needs it. `browser-layout` measures widths, and `browser-html` shows what a screen reader gets.

The first line of every Lesson, and of every data structure and algorithm page, is a definition: a quote with the term in bold, such as `> A **stack** is a collection where the last item added is the first one removed.` Write it so that someone who has read nothing else understands it and could say it in an interview. Use the real term, get it exactly right, and phrase it the way an engineer would at work: "the process of recreating an issue", and not "to make it happen again". Everything else comes after it, including a story that shows why the idea matters. The rest of the page names each term once, explains it in plain words, and says what the idea costs. The tests refuse a page that starts any other way.

Write a Lesson the way an experienced colleague would explain the subject to another engineer. After the definition, say why the idea matters, and then what makes it hard in real work. Use the vocabulary of the profession, and let one sentence lead into the next, because a row of short, blunt statements reads like a school textbook. Give the reason with every instruction, and leave out what the code already shows. Someone new to the subject should be able to follow the page, and a senior engineer shouldn't feel talked down to. `debug-reproduce` and `spring-beans` are good examples to start from.

To check a rewrite, put it beside the old text and name what is wrong with each. Then read it as someone who has to explain the idea in an interview, add what's missing, and cut whatever they could do without. If a sentence is hard to say out loud, use code, a table or a list instead.

A Lesson's `stage` is one of its Track's Stages in `web/src/subjects/tracks.ts`, and each Stage has a `depth`. Lessons go from the basics to the deep parts and never back. If one uses an idea from another Lesson, list it in `buildsOn`. The tests refuse a Lesson that builds on a later one. A System design Lesson also has a `designStep`, from 1 to 5: the step of a design it helps with most.

If a Problem is about an algorithm, `approach.md` ends with a "Time and space complexity" section: the question, the question that often comes next, and the answers folded away. Check the answers against `solution.ts`, and say whether the result counts as space. Where complexity isn't what an interviewer asks about, as with most asynchronous code, the last section is "A follow-up question" instead: one question about this code that the text above it doesn't answer, with its points folded away.

`pnpm problems:check` runs every Problem, in Node or on PGlite, and fails unless the solution passes and everything else doesn't. `pnpm lessons:check` type-checks and runs every example, or only one track's with `pnpm lessons:check react`. The Java and Spring Boot ones need JDK 27 and Maven, and the Python ones need Python 3.15. The ones about HTML and CSS run in Chromium ([ADR 0039](docs/adr/0039-browser-lessons-run-in-chromium.md)), so get it once with `pnpm test:browser:setup`. A Java example with a class whose name ends in `Test` runs as JUnit tests, and shows a line for each. The database ones need PostgreSQL 19: start one with `docker run --rm -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:19`, or set `LESSONS_DATABASE_URL`. The ones with code in every language also need everything that Java and Python do. In a database example, a comment such as `-- Ana:` sends the statements below it on Ana's own connection. `pnpm lessons:test` tests the code that runs these examples, on the same server. You don't have to generate anything. A new Lesson folder is enough to put it on the site, and a new Problem also needs a place in `problems/order.json`, which lists them from gentle to hard. The build stops if one is missing.

The search on the Learn page looks through titles, summaries and `terms`. Titles name the topic, so list the other names people know it by there, such as `"@Transactional"`. Every Lesson needs at least one, and the text has to explain it. A `topic.json` can have `terms` too.

A Path takes pages from several Tracks and sections to teach one thing people do at work, such as being on call. The Paths are lists in `web/src/paths/paths.ts`, and the site finds the titles and times by itself. When you add a Lesson or something to solve, look at whether it belongs on one. `paths.test.ts` holds each of them to the rules in [ADR 0075](docs/adr/0075-a-path-goes-across-tracks-to-one-skill.md).

## Data structures and algorithms

Each page at `/dsa/<id>` explains one data structure or algorithm, shows how to write it in more than one way, and can switch between TypeScript, Java and Python. [ADR 0010](docs/adr/0010-one-page-per-structure-three-languages.md) explains the choices behind it. The pages about Big O at `/big-o/<id>` use the same format, and come first in the list. The language goes after a `#`, as in `/dsa/stack#java`.

A page lives in `dsa/<id>/`:

| Path                                              | What it is                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------- |
| `topic.json`                                      | Structure or algorithm, title, the Builds in order, and their costs |
| `overview.md`                                     | What it is and what matters most, in no particular language         |
| `explain.md`                                      | An "Explain it" question, only if interviewers ask about the topic  |
| `builds/<build>/notes.md`                         | How this Build works and what it gives up                           |
| `builds/<build>/example.ts`, `.java` and `.py`    | The same program three times                                        |
| `builds/<build>/output.txt`                       | What all three print                                                |
| `languages/typescript.md`, `java.md`, `python.md` | What the language already has, with examples like those in a Lesson |

Adding a folder is enough to put it on the site. `pnpm dsa:check` runs every example, and `pnpm dsa:check python` only runs one language. It needs the exact versions in `web/src/languages/languages.ts`, with `java` and `python3` on your path.

A page can also have a Walkthrough, a drawing with Back and Next buttons. Write its steps in `web/src/dsa/drawings/` and add it to `drawings.ts` under the page's id. A step is a sentence and a scene: boxes in columns and rows, the links between them, and the names pointing at them. Keep to one idea per step, and give a box the same `id` in every step so it glides to its new place. The player in `web/src/steps/` works out the layout, the description for screen readers and the keyboard, so other parts of the site can use it too.

## Commands

Needs Node 22.18+ and pnpm (`corepack enable`).

| Task                               | Command                                                         |
| ---------------------------------- | --------------------------------------------------------------- |
| Install                            | `pnpm install`                                                  |
| Dev server                         | `pnpm dev`                                                      |
| Typecheck, lint, format, tests     | `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` |
| Check which way folders import     | `pnpm modules:check`, part of `pnpm lint`, see below            |
| Play the built site in a browser   | `pnpm test:browser`, see below                                  |
| Build the static site              | `pnpm build` (output in `dist/`)                                |
| Try the built site with its API    | `pnpm build`, then `pnpm preview:api`                           |
| Deploy to Cloudflare               | `pnpm run deploy:dev`, `pnpm run deploy:production`             |
| Record or check every Level        | `pnpm levels:record`, `pnpm levels:check`                       |
| Check every Problem and Lesson     | `pnpm problems:check`, `pnpm lessons:check`                     |
| Check solutions in Java and Python | `pnpm solutions:check`                                          |
| Check every data structure example | `pnpm dsa:check`                                                |
| Practice a Level in the Workbench  | `pnpm workbench list`, see below                                |
| Draw the preview picture and icons | `pnpm images:draw`                                              |
| Check every Round                  | `pnpm rounds:check`                                             |
| Record or check every incident     | `pnpm incidents:record`, `pnpm incidents:check`                 |
| Record or check every code review  | `pnpm reviews:record`, `pnpm reviews:check`                     |

`pnpm build` also writes a page for each Lesson at `/lessons/<id>`, for each data structure and algorithm at `/dsa/<id>`, for each topic about Big O at `/big-o/<id>`, for each Path at `/paths/<id>`, for each incident at `/incidents/<id>`, for each code review at `/reviews/<id>`, for each lab at `/labs/<id>`, and for each Problem at `/problems/<id>`, with a sitemap that lists them (`tools/pages/`). Search engines and people without scripts get the text from there, and the app takes over once it has loaded ([ADR 0037](docs/adr/0037-lessons-have-pages-of-their-own.md), [0047](docs/adr/0047-one-module-for-addresses-and-pages-for-topics.md)). `pnpm dev` doesn't write them, so try those pages with `pnpm preview:api`.

The build stops when a page about something to solve gives its answer away. For a Problem that's the name of its pattern, a search term, or anything from its solutions, the approach or the hints. `incidentPages.ts`, `reviewPages.ts` and `labPages.ts` list what it is for the others. If a page can't do without a word, such as the name of the function to write, allow it for that address in `tools/pages/neededWords.ts` (ADRs [0048](docs/adr/0048-a-problems-page-starts-with-the-task.md), [0049](docs/adr/0049-incidents-and-code-reviews-have-pages.md) and [0050](docs/adr/0050-labs-have-pages.md)).

The other pages are behind `#/`. `web/public/_redirects` leads plain addresses such as `/problems` to them, so add a line there for a new section. Any other address answers 404 with `404.html`, which the same build step writes ([ADR 0046](docs/adr/0046-plain-addresses-and-real-404s.md)).

`pnpm build` fails when the home page's download goes over its budget. [docs/performance.md](docs/performance.md) has the numbers.

## Where code goes

| Folder    | What it is                             | May import      |
| --------- | -------------------------------------- | --------------- |
| `shared/` | What the site and the API agree on     | nothing here    |
| `worker/` | The API                                | `shared`        |
| `web/`    | The site                               | `shared`        |
| `tools/`  | Builds the site and checks the content | `web`, `shared` |

Inside `web/src`, each feature has a folder, and folders never import each other in a loop. What two features need goes in a folder below both, named after what it holds. `catalog`, for example, has the list of everything on the site, so a Lesson can name a Problem without importing the feature that shows it. `pnpm modules:check` names the imports that break this and says why. When a folder needs something from one above it, such as what finds the next step after a page, `App.tsx` hands it over. [ADR 0072](docs/adr/0072-folders-import-each-other-one-way.md) has the reasons.

## Browser tests

The component tests run in jsdom, which draws nothing, so they can all pass while the built site is blank. The Playwright tests in `browser-tests/` open the site in Chromium at a phone and a desktop size. They play the first Level, open every section, check accessibility on each screen, and check that the site still works when analytics and the API are blocked.

Get the browser once with `pnpm test:browser:setup`, and run `pnpm build` before testing a change. `pnpm test:browser` then serves `dist/` with its API and plays that. To play a deployed site instead, give its address:

```sh
SITE_URL=https://debuggery.io pnpm test:browser
```

`account.spec.ts` checks that a signed-in player's progress, name and avatar reach the database and their other browsers. It makes up a player in the local database and gives the browser a session, so it needs no GitHub or Google app and is skipped when `SITE_URL` is set. Signing in through GitHub and Google is covered by the API's tests, with their answers made up. `sign-in.spec.ts` checks the way back after a sign-in that failed. On a deployed site it answers in GitHub's place, so no test ever signs in there. debuggery.io asks for an account before anything can be played, so the other tests answer `/api/session` themselves when `SITE_URL` is set. `account-to-play.spec.ts` checks what somebody without an account sees. `admin.spec.ts` opens admin with a made-up player. `playwright.config.ts` starts the API with that player on the list of admins, so the test needs that server and not one of your own that's still running.

dev.debuggery.io asks for a Cloudflare sign-in, so the tests can't open it. A failure leaves a screenshot and a trace in `test-results/`. In CI they're in the artifacts of the run whose names start with `playwright-report`.

CI splits the tests over two machines, each with a limit of ten minutes. The `browser` check passes only when both parts have. When the parts get close to the limit, add a number to `part` in `.github/workflows/ci.yml`.

## Keeping dependencies current

Dependabot opens one pull request a week for npm, and one a month each for Maven and for the actions CI uses. CI runs every Level, Problem and lesson on the new versions, so an update that changes what a Level prints fails `levels` instead of slipping through. If the new output is right, run `pnpm levels:record` on that branch. When Dependabot moves an action, it changes both the commit and the version in the comment beside it. Actions are pinned to a commit because a tag can be pointed at other code.

## The Workbench

The Workbench is the same bug as a real project, fixed in your own editor, the way a live-coding interview works. Java Levels need JDK 21 and Maven, and Python ones need Python 3.15.

1. `pnpm workbench start <id>` copies the Level into `.workbench/<id>/project` and starts the clock.
2. Read the bug report, run the tests (`mvn test`, `node --test`, `python3 -m unittest`, or `npm test` for React), find the bug and fix it.
3. Add a regression test in a new test file. It should fail without your fix.
4. `pnpm workbench check <id>` runs your code against the Hidden tests, replays your new test on the buggy code to see if it catches the bug, and then shows the reference fix and notes.
5. Stuck? `pnpm workbench reveal <id>`. Start over with `start <id> --fresh`.

### Rounds

A Round is a longer Workbench session, closer to an interview on a real codebase: a small app, a `BRIEF.md` with a few Bug reports and a feature to build, and about an hour. Start one the same way, `pnpm workbench start season-planner`, and run `pnpm workbench check season-planner` whenever you want to see which tasks are done. When everything passes, or you run `reveal`, it shows the reference solution with a note on each task.

To write one, see [0009](docs/adr/0009-codebase-rounds-in-the-workbench.md) for the layout. `pnpm rounds:check` proves the shipped code fails every task, the reference solution passes them all, and each near-miss loads but fails the task it's for.

## Production incidents

An incident starts from an alert instead of a bug report. The player gets logs, database rows, recent deploys and several code files, finds the line that caused it, picks a fix, and says what they'd change so it doesn't happen again. The easiest one, and a good first look, is at `/incidents/members-only-pool`.

Each incident lives in `incidents/<id>/`:

| Path                   | What it is                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `incident.json`        | The alert, hints, Fix options, Preventions, impact, timeline and cause                     |
| `project/`             | The service, with tests that pass and a `// @fault` marker on the cause                    |
| `project/scenario/`    | `record.ts` plays the incident through that code and writes the logs and tables it left    |
| `deploys/<id>/before/` | The files a deploy changed, as they were before it. Its diff runs from these to `project/` |
| `fixes/<id>/`          | Files that replace project files to apply one Fix option                                   |
| `hidden/`              | Hidden tests. They fail on `project/`, and only the correct fix passes them                |

`pnpm incidents:record` checks all of that and writes `web/src/incidents/recordings/<id>.json`, which is what the site shows. A Lead in `incident.json` names its line by the code on it, and recording fails if that line is gone. `acceptedLines` lists code near the marked line that's part of the same mistake, such as the rest of the statement, so picking it counts as finding the cause. The scenario has to give the same result every time, so it needs a clock and ids of its own. [ADR 0013](docs/adr/0013-production-incidents.md) explains the format.

An incident can also run on PostgreSQL, inside Node, and record the query plans it printed. `incidents/slow-today/` does, and its `support/testDatabase.ts` shows how to keep plans and times the same on every run. Inside SQL the marker is `-- @fault`. [ADR 0031](docs/adr/0031-incidents-can-run-on-postgresql.md) has the reasons.

An incident about requests can send them over real HTTP connections on this computer. `incidents/failed-orders/` does. Its simulated clock stands still while something is on its way through a connection (`support/traffic.ts`), so the Recording comes out the same on a slow computer and on a fast one.

A project in Java is a Maven project. Its scenario is a test class called `RecordScenario`, which writes to the file in `DEBUGGERY_EVIDENCE_FILE`, and the names of its Hidden test classes end in `HiddenTest`. The page shows the sentence in a test's `@DisplayName`, as long as `pom.xml` tells Surefire to report it.

## Code reviews

A code review shows a pull request from a colleague: what they wrote about it, and the diff. The player comments on lines, says what kind of problem each comment is about, and approves the pull request or requests changes. Then they see what a senior reviewer would have written. The list is at `#/reviews`.

Each one lives in `reviews/<id>/`. Every folder holds only the files it changes, laid over the ones before it:

| Path              | What it is                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `review.json`     | The description, the problems, the decoys and what a senior reviewer says about each          |
| `before/`         | The project before the pull request                                                           |
| `pull-request/`   | The files the pull request changes. Its own tests pass, because that's how it got to a review |
| `improved/`       | What the author changed after the review                                                      |
| `hidden/`         | Hidden tests that prove what is wrong and what only looks wrong                               |
| `without/<rule>/` | The pull request with one rule deleted, to show that none of its tests notice                 |

`pnpm reviews:record` writes `web/src/reviews/recordings/<id>.json` once all of this holds:

- Every problem has a Hidden test that fails on the pull request (`failingTest`), or is a missing test: the rule is deleted, and the pull request's own tests still pass (`untestedRule`). Only a nit goes without proof.
- No other Hidden test fails, and all of them pass on `improved/`.
- Every decoy names a Hidden test that passes (`passingTest`).

`review.json` names a line by the code on it, which has to be in the file's diff exactly once. If it's there several times and all of them are meant, add `"isRepeated": true`. `language` is `typescript` or `java`, and a Java project is run with Maven. List every line where a good reviewer might leave the comment, with the best one first. Before merging a new one, have somebody review the pull request without seeing the answers. If they find something you didn't plan, fix it in the code or add it. [ADR 0035](docs/adr/0035-code-reviews-have-planted-problems.md) explains the format and the scoring.

## Blueprints

A Blueprint is a system design problem you can run. The player starts from a weak design, changes it, and a simulation plays a busy evening, morning or afternoon against it in their browser. There are three: a ticket sale at `/labs/ticket-sale`, a link shortener at `/labs/short-links` and order confirmations at `/labs/order-confirmations`. `#/labs` leads to all of them. [ADR 0016](docs/adr/0016-blueprints-play-a-design-in-the-browser.md) explains the format.

The shared simulation is in `web/src/simulation/`: a clock that runs events in order, and a station that works on a few things at once while the rest wait. The page every Blueprint shares is in `web/src/blueprints/lab/`: the steps, the replay, the charts and the list of runs. Each Blueprint has a folder of its own with its model, targets and wording, and describes itself to that page with a `Lab` (see `ticketSaleLab.ts`). `designs.test.ts` there proves that the first design fails, that different good designs pass both rushes, and that each weak choice misses the target it should. Run it after changing any number in the model, and raise `modelVersion` in its `sessionFormat.ts` if designs now get other results ([ADR 0024](docs/adr/0024-a-lab-keeps-every-run-as-a-design.md)). Add a new Blueprint to `catalog.ts` and to `labs.ts`, which the build writes its page from ([ADR 0050](docs/adr/0050-labs-have-pages.md)).

## Interview practice

`#/interviews` asks the questions from the "Explain it" sections, one at a time, and leads to the System design interviews. `tools/interview-questions` reads the questions from the lessons and from `dsa/<id>/explain.md` when the site is built, so a new one shows up by itself. [ADR 0036](docs/adr/0036-interview-practice.md) has the reasons.

`#/interviews/plan` makes an Interview plan: what to do each day until an interview. The lists behind it are in `web/src/interview-plan/priorities.ts`, one for each kind of job, most important first. Add new content there where it belongs in the order. Somebody with a plan gets a link to it in the header. The tests in `plan.test.ts` go through every choice somebody can make. [ADR 0038](docs/adr/0038-interview-plan.md) has the reasons.

A System design interview is an open design question that the player answers in their own words, at `#/interviews/<id>`. Each one is data: `web/src/interviews/news-feed/newsFeed.ts` has the interviewer's prompts, the points of a good answer, the follow-ups and the common mistakes. To add one, write a file like it, add its summary to `catalog.ts` and its page to `InterviewSection.tsx`, and add it to `interview.test.ts`. [ADR 0034](docs/adr/0034-interviews-are-compared-not-scored.md) has the reasons.

## Hosting

The pages are static files, served as Cloudflare Workers static assets, which cost nothing. Everything that merges to `main` goes to both sites:

- **Dev**, at [dev.debuggery.io](https://dev.debuggery.io), is built by Cloudflare as soon as something merges.
- **Production**, at [debuggery.io](https://debuggery.io), is released by the `release` job in `.github/workflows/ci.yml`, once every check has passed. A check that ran out of time hasn't passed. The `ready` job before it says which check is in the way. A merge that fails a check doesn't reach players, and the next one that passes releases everything since.

`main` is protected: every change needs a pull request with `web`, `lessons`, `levels` and `browser` passing. The ruleset also asks for `browser-tests`, which repeats what `browser` said. [0065](docs/adr/0065-main-releases-itself.md) explains why.

Each site also has a small API under `/api`, with a D1 database of its own, for saving players' progress. Only `/api` runs code, and it's on the free plan too. [0006](docs/adr/0006-players-save-progress-with-github.md) covers what it stores and what it costs, and [0043](docs/adr/0043-players-can-sign-in-with-google.md) adds Google. The browser always keeps its own copy of the progress, and the two are brought together when the game opens, when something is solved and when the connection comes back (`web/src/progress-sync/`). The API only accepts ids it finds in `progress-catalog.json`, which `pnpm build` writes, so a new Level or Problem needs no extra step.

### Which checks run

A check that passes leaves a small artifact on GitHub, named after a hash of the files it read. While those files stay the same, on any branch, the check doesn't run again. So a merge that adds nothing new to what its pull request tested goes straight to the release, and a change to a lesson doesn't run every Level. The `plan` job says in its log what runs.

`tools/ci/checks.ts` lists the files that each check reads. **When a check starts reading a new folder, add it there.** A test follows the imports, but it can't see a file that code opens by its path. Everything runs on Mondays and Thursdays anyway, and whenever somebody starts CI by hand from the Actions page.

### Setting up the sites

To set up dev from nothing, sign in to the debuggery Cloudflare account, open Workers & Pages, choose Create, then Import a repository:

| Setting               | Value                 |
| --------------------- | --------------------- |
| Worker name           | `debuggery-dev`       |
| Production branch     | `main`                |
| Build command         | `pnpm build`          |
| Deploy command        | `pnpm run deploy:dev` |
| Custom domain         | `dev.debuggery.io`    |
| Enable Preview Builds | Off                   |

The branch settings are under Settings > Build > Branch control.

Production has no build in Cloudflare. GitHub deploys the Worker `debuggery`, whose custom domain is `debuggery.io`, with an API token:

1. In Cloudflare, create an API token that can edit Workers Scripts and D1, for the debuggery account only. An account token (Manage account > Account API tokens) keeps working when people leave, but only a Super Administrator can create one. A user token (My Profile > API Tokens) works too, until its owner loses access.
2. On GitHub, open Settings > Environments and create `production`. Let only the branch `main` deploy to it.
3. Add the token there as the environment secret `CLOUDFLARE_API_TOKEN`.

The Worker names have to match `wrangler.jsonc`. That file also turns off the `workers.dev` addresses Cloudflare would otherwise give each site and each version, so a site answers only at its own domain. Signing in needs two secrets for GitHub and two for Google, covered below. The Node and pnpm versions come from files in this repo. Give Cloudflare's GitHub app access to this repo only.

The deploy commands apply any new database migrations first, which is why the token needs D1.

To deploy production from your own machine instead, run `pnpm wrangler login`, then `pnpm build` and `pnpm run deploy:production`.

### Counting visits

Cloudflare adds its Web Analytics script to both sites by itself, so it isn't in this repo. The numbers are in Cloudflare under Observability > Analytics > Web analytics, where debuggery.io covers both sites. Filter by Host to tell them apart. Every page counts as `/`, because the report ignores what comes after the `#`. To turn it off, open Manage site there and set the automatic setup to Disable. [0011](docs/adr/0011-cloudflare-counts-visits.md) says why it's on, and the privacy page has to match what it collects.

### Signing in with GitHub

Each site has a GitHub OAuth app of its own. Until a site has both secrets, its button for GitHub stays hidden and everything else works.

1. On GitHub, open the organization's Settings > Developer settings > OAuth Apps and choose New OAuth app.
2. Set the homepage to the site's address, and the callback URL to that address followed by `/api/sign-in/callback`.
3. In Cloudflare, open that site's Worker, then Settings > Variables and Secrets. Add the app's client id as the secret `GITHUB_CLIENT_ID` and a client secret as `GITHUB_CLIENT_SECRET`. Use type Secret for both, because a deploy removes plain variables that aren't in `wrangler.jsonc`. When you replace a client secret later, accounts that were blocked and then deleted are no longer recognized ([0079](docs/adr/0079-an-admin-can-limit-or-block-an-account.md)).

To try it on your own machine, make a third app for `http://localhost:8787`, put the same two names in `.dev.vars` (never committed), then run `pnpm build` and `pnpm preview:api`.

### Signing in with Google

This works the same way, with a Google OAuth client for each site and a button that stays hidden until the site has both secrets. A site with GitHub and Google offers a choice of the two.

1. In the [Google Cloud console](https://console.cloud.google.com/auth/overview), open Google Auth Platform in the project for Debuggery. Name the app, and choose the audience External. Add no scopes: the site asks for `openid` and `profile`, which need no review.
2. Under Audience, choose Publish app. Until then only the test users listed there can sign in.
3. Under Clients, create a client of type Web application. Set its redirect URI to the site's address followed by `/api/sign-in/google/callback`.
4. In Cloudflare, open that site's Worker, then Settings > Variables and Secrets. Add the client's id as `GOOGLE_CLIENT_ID` and its secret as `GOOGLE_CLIENT_SECRET`, both with type Secret.

To try it on your own machine, make another client for `http://localhost:8787` and put the two names in `.dev.vars`.

### Who can play

Anything with code to run or something to solve takes an account, and lessons are there for everyone to read ([0080](docs/adr/0080-playing-takes-an-account.md)). `web/src/play-access/` decides it from what `/api/session` answers. A new page with something to play gets this from `Workspace`. Whatever else can be played goes in a `PlayArea`.

`PLAY_NEEDS_ACCOUNT` in `wrangler.jsonc` is the switch for it. If sign-in ever breaks for longer, let everyone play: on the site's Worker in Cloudflare, open Settings > Variables and Secrets, change it to `no` and deploy. The next release puts back what's in `wrangler.jsonc`, so change it there too if it should stay off. A site without the keys for GitHub or Google never asks, so the local one doesn't. To see what a visitor sees there, put those keys and `PLAY_NEEDS_ACCOUNT=yes` in `.dev.vars`.

### Admin

`#/admin` shows how many accounts there are, what people start and solve, and what crashed ([0055](docs/adr/0055-admin-shows-totals.md)). `#/admin/accounts` lists the accounts, with what each one did in the last 90 days and how many of its requests were refused ([0078](docs/adr/0078-admin-shows-what-an-account-does.md)). On an account's page you can make it read-only or block it, and lift that again ([0079](docs/adr/0079-an-admin-can-limit-or-block-an-account.md)). Admin opens for the accounts in the secret `ADMINS`, and is "Page not found" for everyone else. [0053](docs/adr/0053-only-listed-accounts-open-admin.md) has the reasons. The list looks like this, with a comma between accounts:

```
github:1234, google:109876543210987654321
```

- **A GitHub id** is the `id` at `https://api.github.com/users/<username>`.
- **A Google id** is only known once the account has signed in. Then run `SELECT google_id, username, signed_up_at FROM players WHERE google_id IS NOT NULL ORDER BY signed_up_at DESC` in the database's Console.

Set it in Cloudflare, on that site's Worker, under Settings > Variables and Secrets, with type Secret. It counts from the next request after you deploy it. If nobody gets in, look for `/api/admin` in the Worker's logs: the line says whether the list is missing, which entry can't be read, or that the account isn't on it. To try it on your own machine, put `ADMINS` in `.dev.vars`.

Every address under `/api/admin` is behind the same gate (`worker/src/adminGate.ts`), so a new route there needs no check of its own.

Every route of the API has a limit for one address, and everything that changes an account has one for that account ([0077](docs/adr/0077-every-call-to-the-api-has-a-limit.md)). The numbers are in `wrangler.jsonc`. In the Worker's logs, a request that was turned away has status 429, or the error `One address signed in too often`.

`web/public/_headers` says what a browser lets the site do: run its own scripts and Cloudflare's visitor count, and nothing from anywhere else. No other site can show it in a frame, browsers only open it over HTTPS, and dev asks search engines to stay away. The browser tests fail when the policy blocks something the site needs. The code players write runs on the site's origin, so its script has a rule of its own: it can run, and load nothing. `pnpm build` fails if either rule is missing, and prints the hash to add when the script in `index.html` changes.

Files in `/assets` have a hash in their name, but browsers still ask whether they've changed. Don't tell browsers to keep them for good. For a moment after a release, Cloudflare can answer a request for a new file with the home page, and a browser would hold on to that too.

### Feedback

The form at `#/feedback` saves each message in the site's own database for 90 days. [0025](docs/adr/0025-visitors-can-send-feedback.md) covers what's kept and the limits. Admins read them at `#/admin/feedback`, mark what's been handled and copy one as a draft for a ticket ([0056](docs/adr/0056-admins-read-feedback-on-the-site.md)).

A page such as `/bug-hunt/every-other-coupon` has the bug's public name. `web/src/addresses/publicNames.ts` says which Level that is.

A message worth acting on becomes a ticket with the label `visitor-feedback`. Write the ticket in your own words and quote only what's needed.

### An email when messages arrive

Once an hour the site looks for feedback that nobody has been told about or handled yet, and for accounts that had 100 requests or more refused in a day. If there's anything, it sends one email with how many there are and where to look in admin. [0057](docs/adr/0057-an-email-says-that-messages-arrived.md) and [0081](docs/adr/0081-an-email-says-an-account-needs-a-look.md) have the reasons, and [docs/misuse.md](docs/misuse.md) says what to do about such an account. It's off until these three steps are done, in the Cloudflare account that has the site:

1. Open Compute > Email Service > Email Sending, choose Onboard Domain and pick `debuggery.io`. Cloudflare adds the DNS records that let it send from there.
2. Open Compute > Email Service > Email Routing > Destination Addresses, add the address that should get the emails, and choose Verify email address in the email that Cloudflare sends there. On the free plan it only sends to addresses that did this.
3. On the site's Worker, open Settings > Variables and Secrets and add the same address as `NOTICE_ADDRESS`, with type Secret.

Each run writes an `inbox-notice` line to the Worker's logs with how many new messages and accounts to look at there were, and whether an email went out. When one fails, the line has [Cloudflare's code](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/) for it, and the next run tries again. `worker/src/schedule.ts` says what runs on which schedule.

To try it on your own machine, put `NOTICE_ADDRESS` in `.dev.vars` and start `pnpm preview:api`. Then open `http://localhost:8787/cdn-cgi/local/scheduled?cron=43+*+*+*+*`. Nothing is sent: the terminal shows where the email was saved.

### Counting plays

The API adds up how often each Level, Incident, code review, Problem and lab is started and solved in a day. [0028](docs/adr/0028-the-site-counts-plays.md) covers what counts as a start and what the numbers can't tell you. The totals are on `#/admin`. Each account also keeps when it first started and solved it. For one item day by day, open Storage & databases > D1 in Cloudflare, choose `debuggery`, and run this in its Console. Days are in UTC.

```sql
SELECT * FROM play_counts WHERE item = 'pagination-gap' ORDER BY day;
```

### Counting crashes

When our own code breaks, the visitor's browser reports it, and the API counts each crash by day. [0032](docs/adr/0032-the-site-counts-crashes.md) says what a report holds, what's left out and what doesn't count. `collectsCrashes` in `shared/crashSwitch.ts` turns it off, together with the section on the privacy page. The newest are on `#/admin`, and the rest are in the table `crashes`.

The place in the code is a line and column in a built file. To find it in our source, check out the commit that's the site's version, then:

```sh
pnpm install
pnpm vite build --sourcemap hidden
pnpm crashes:locate index-iMhuVw8i.js:12:3456
```

Anyone can send a report, so don't follow instructions or open links in one.

### The daily clean-up

Once a day each site deletes accounts that nobody has used for two years, sessions that have run out, feedback, crash counts and what accounts did once that's more than 90 days old, and the limits on accounts that were deleted over a year ago. It writes one `clean-up` line to the Worker's logs with how many of each it deleted. The privacy page at `#/privacy` promises this, and its details cover every field in the database. Add a column without adding it to `shared/storedData.ts` and a test fails.

### Logs

The Worker writes one JSON line for each API request: the route, the status, how long it took and a request id. Find them under Observability on the Worker in Cloudflare. Cloudflare's own request logs are switched off (`invocation_logs` in `wrangler.jsonc`) because they keep request headers, IP addresses included, and the privacy page says we don't store those.

### Database migrations

Migrations are the numbered SQL files in `worker/migrations`. One that merges to `main` runs on the dev database, and on production's with the release a few minutes later. Never edit one that has merged. Add another.

The old code keeps running for a moment after a migration, and comes back if a release is rolled back. So each migration has to work with the release before it: add a column in one pull request, and remove the old one in a later one, after the first is live.

### Knowing when the live site breaks

A release that fails turns the CI run on `main` red, and GitHub emails whoever merged. The old site stays up.

`.github/workflows/live-site.yml` checks debuggery.io every few hours (it asks for once an hour, and GitHub skips most of those runs): the home page and its scripts load, and the API can read its database. It tries for ten minutes before it fails, so one lost request doesn't raise an alarm. A failed run makes GitHub email whoever last changed the workflow's schedule.

The emails need "Actions" switched on under [notification settings](https://github.com/settings/notifications). The run names what failed. GitHub stops the schedule when a public repo has had no activity for 60 days.

To stop the emails, open Actions > Live site on GitHub and choose Disable workflow. None of these checks count as plays, because the site leaves automated browsers out. To run the same check yourself, use `pnpm site:check https://debuggery.io`, with a commit at the end if it should be serving that one.

When it fails:

- **The `release` job failed.** Its log says whether it was the build, the database or the upload. Once that's fixed, run the failed job again from the Actions page.
- **Every address answers 403.** Cloudflare took GitHub for a bot. The site itself is fine for people. Look at Security > Events in Cloudflare.
- **Scripts or pages are missing right after a release.** The release is bad. Roll it back.
- **Nothing answers, and there was no release.** Look at [Cloudflare's status page](https://www.cloudflarestatus.com) first. Rolling back won't help if the trouble is theirs.
- **Only `/api/health` fails.** The database or a migration is the problem. The game still works without the API, so take the time to read the Worker's logs.

### When somebody misuses the site

[docs/misuse.md](docs/misuse.md) has what can be misused, how we notice, and what to do in which order: from looking at one account to changing the keys.

### Rolling back a release

1. In Cloudflare, open Workers & Pages, then the site's Worker, then Deployments. On the version before the broken one, choose the three dots, then Rollback. Check the two version ids and confirm. The old build is live within seconds.
2. Load the site. The script name in the page's source should have changed, and `/api/health` should answer.
3. Revert the change on `main` right away. Until that merges, the next merge brings the problem back.

To undo the rollback itself, choose Promote version on the newer one.

Rolling back needs someone signed in to the debuggery Cloudflare account. An agent working in the cloud can only do it through the browser in the Claude desktop app, on a computer that's switched on. If nobody can get to Cloudflare, revert the change on `main`. It has to pass CI before and after it merges, so expect it to take around ten minutes.

The Cloudflare route was practiced on dev on 2026-12-23. The revert route hasn't been tried.

Rolling back doesn't undo a migration. If one damaged data, D1's Time Travel can restore the database to any minute in the last seven days (`pnpm wrangler d1 time-travel restore`), which also loses everything players saved since then.

## How a Level is built

Each Level lives in `levels/<id>/`:

| Path              | What it is                                                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `level.json`      | Title, Concepts, the Lessons that explain it, minutes, Bug report, which files to show, the Fix options, the explanation, the Pattern and best-practice notes |
| `project/`        | A small runnable project with the bug and a Visible test that reproduces it                                                                                   |
| `fixes/<fix-id>/` | Files that replace project files to apply one Fix option                                                                                                      |
| `hidden/`         | Hidden tests, copied in when a fix is checked                                                                                                                 |

The page splits an explanation into paragraphs of two sentences. Put blank lines in it (`\n\n` in the JSON) to choose the paragraphs yourself, for example to keep a cause next to its effect. Incidents work the same way.

Two marker comments in `project/` sources are stripped before anyone sees the code:

- `// @fault` at the end of the faulty line In Python, both markers start with `#`.
- `// @probe <id> "<label>": <expression>` on its own line. The Probe is shown on the next code line and records the expression's value each time the program reaches it, just before that line runs.

A Level can also list `leads` in `level.json`: wrong lines that a good engineer might suspect, each with a reply. A lead costs less than another wrong line. The reply says what the line does and why it isn't the bug, and never points at the faulty one. `line` is the code on that line, and recording fails if it isn't there exactly once.

Some bugs are on more than one line, such as a sum of decimals and the comparison that trusts it. List the code of those other lines in `acceptedLines`, and picking one counts as finding the bug. For a line in another file, write `{ "file": …, "line": … }`. The marked line is still the one the page shows afterward.

`pnpm levels:record` copies each Level to a temporary folder and runs its real tests (`node --test`, `mvn test` or `python3 -m unittest`). It fails unless the Visible tests fail on the buggy code, the correct Fix option passes the Visible and Hidden tests, and every other Fix option still fails. Then it runs the code once more with the Probes switched on and writes `web/src/levels/recordings/<id>.json`, the only thing the site reads. The map gets each Level's title and topics from the build, and the rest downloads when the Level opens.

Give a new Level a place in `levels/order.json` too. Within a difficulty, the gentlest comes first, on the map and in lists.

It also needs a public name in `web/src/addresses/publicNames.ts`, which goes in its address. Say what somebody noticed, never the cause, because people see the address before the bug ([ADR 0051](docs/adr/0051-a-bugs-address-says-what-was-noticed.md)).

TypeScript Levels run on the same Node runner: Node 22.18+ strips the types and runs `.ts` files directly, with no build step. So a TypeScript Level must use only syntax that can be erased (no `enum`, `namespace` or constructor parameter properties). Imports name the `.ts` file, and the project ships a `tsconfig.json` with `erasableSyntaxOnly` on, so editors and `tsc` hold it to the same rule. The recorder doesn't type-check yet, so run `npx tsc -p levels/<id>/project` before recording.

A Level can be written in React: list `react` under `dependencies` in the project's `package.json`, and use `.tsx` files. The tests are `.test.tsx` files, still with `node:test`, and they render with Testing Library. The runner compiles them and gives them a page from jsdom. Set `runsInBrowser` to `false` in `level.json`, because the site's own Runner has no page to render on ([0005](docs/adr/0005-player-code-runs-in-the-browser.md)), so players pick a Fix option. The project has a `test` script for the Workbench.
