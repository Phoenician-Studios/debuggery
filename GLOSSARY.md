# Glossary

The words we use in code, copy, tickets and pull requests. Each entry lists words to avoid.

**Arcade**: the Debuggery site as a whole. It started as a set of short games, and now has Incidents, Labs, Problems and Lessons too. In copy, say Debuggery or the site. _Avoid:_ platform, app.

**Game**: one way of playing inside the Arcade, such as Bug Hunt. _Avoid:_ mode (that word is for Quick mode and Workbench).

**Bug Hunt**: the game where you track down a real bug in a short program.

**Level**: one puzzle in a game: a small runnable project with one bug, its Bug report, Probes, Fix options and an explanation. _Avoid:_ challenge, kata, exercise.

**Galaxy**: all the Levels for one language, or two that belong together. _Avoid:_ world, track, course.

**Constellation**: the Levels in a Galaxy that are about the same kind of problem, such as Async. _Avoid:_ category, chapter.

**Star**: a Level's place on the map. It's _lit_ once the Level is solved, and the page says "solved". Its color, size and rays show the Level's difficulty: blue-white for easy, gold for medium, red for hard.

**Signal**: an Incident's place on the map, outside every Galaxy. It sends out rings until the Incident is resolved. _Avoid:_ star, alert (that's the message an Incident opens with).

**Level list**: every Level in one list, to search and filter. The other way to see Bug Hunt besides the map. _Avoid:_ catalog, table, Star index (that's the list beside the map).

**Star index**: the list beside the map, with every link the map has. _Avoid:_ sidebar, menu.

**Bug report**: what a user or teammate saw go wrong, written the way they would file it. It describes symptoms, never the cause. The list of Levels shows its first sentence alone, so that sentence says what goes wrong.

**Feedback**: what a visitor sends us about the site from the form at `#/feedback`. If there's something to do about it, it becomes a ticket. _Avoid:_ Bug report (that's part of a Level), review, contact form.

**Play**: one start or one solve of a Level, Incident, Code review, Problem or lab, counted once per browser. We keep daily totals and nothing about who. _Avoid:_ event, session, conversion.

**Player progress**: what the player has started and finished, for every kind of item on the site. Each feature saves its own part and decides what done means there. Anything that asks about more than one kind asks `web/src/player-progress/`. An account keeps only the scores, the opened Galaxies and the solved Problems. A reset deletes all of it ([0044](docs/adr/0044-a-reset-lists-what-it-keeps.md)). _Avoid:_ history, stats, Play (that's an anonymous count).

**Crash**: our own code breaking in a visitor's browser. An error in code the player wrote isn't one. _Avoid:_ bug (that's in a Level), incident, exception.

**Probe**: a point in a Level's code where the player can look at what really happened, such as a variable's value or how many queries had run. Using one costs points in a scored round. On screen the button says _Inspect_, the word debuggers use. _Avoid:_ hint (a probe shows facts, not advice).

**Hit**: one time the program passed a Probe while it was recorded. A Probe can have zero, one or many Hits, each with a step number so their order is visible.

**Recording**: the file CI writes for each Level after running its real code: the code to show, every Probe's Hits and the Fix options, plus the project and its tests on Levels that run in the browser. The game only ever plays back Recordings. _Avoid:_ snapshot, fixture.

**Fault**: the line where the bug is. The player names it before choosing a fix. Other lines that are part of the same mistake can count too: its _accepted lines_.

**Fix option**: one of the fixes offered in Quick mode. Exactly one is correct. The others are near-misses that CI has proven still fail.

**Written fix**: the faulty file as the player rewrote it in Quick mode, on JavaScript and TypeScript Levels. It solves the Level when it passes the Visible and Hidden tests in the browser. _Avoid:_ custom fix, own fix, submission.

**Visible test**: the test a Level ships with. It reproduces the Bug report and fails until the bug is fixed.

**Hidden test**: a test whose code the player doesn't see, used to check that a fix or a solution is right and not only that it makes the Visible test pass. In a Problem and an Incident its name is shown, so a failure says what to think about.

**Problem**: a function to write yourself, with a short brief, starter code and tests. Bug Hunt has Levels; the Problems page has Problems. _Avoid:_ challenge, kata, exercise.

**Near-miss**: a believable wrong solution to a Problem, kept in the repo to prove that the tests catch it.

**Lesson**: a short read about one idea, with examples that show what they print. The player can change and run the examples about JavaScript and TypeScript, debugging, math and system design. A Lesson never uses or names a Level, though it can lead to one that it explains ([0033](docs/adr/0033-solved-bugs-lead-to-lessons.md)). _Avoid:_ tutorial, course, post.

**Explain it**: the interview question at the end of a Lesson or a data structure page, with the points of a good answer folded away. The reader answers out loud first. _Avoid:_ quiz, exercise, flashcard.

**Learn**: the section of the site for reading. It lists every Track and leads to the Problems. _Avoid:_ Resources, academy.

**Track**: the Lessons or other pages about one subject, such as Java or data structures, in the order to read them. The Lessons' ones are listed in `web/src/lessons/tracks.ts`. _Avoid:_ category, course, module.

**Stage**: a step in a Track, with a line on what the reader can do after it. Every Lesson belongs to one. Nothing is locked. _Avoid:_ level, chapter, unit.

**Depth**: how far a Stage or a data structure page goes into its subject: _basics_ is where the subject starts, _everyday_ is what most work with it needs, and _deep_ is for when the usual way isn't enough. On screen they're Basics, Intermediate and Advanced. It rates the material and never the reader. _Avoid:_ level (that's a puzzle), difficulty (a Level or a Problem has one), beginner, expert.

**Data structure page**: a page under `#/dsa` that explains one data structure or algorithm once and shows its code in TypeScript, Java or Python. In code it's a `Topic`. _Avoid:_ lesson (a Lesson has one language).

**Big O page**: a page under `#/big-o` about working out and comparing what code costs. It's a `Topic` of the kind `cost`, with examples where a data structure page has ways to build it. _Avoid:_ complexity page.

**Build**: one way to make a data structure or write an algorithm yourself, such as a queue made of two stacks. Every data structure page has at least two.

**Walkthrough**: a drawing that changes one step at a time, with a sentence for each step and Back and Next buttons. It lives in `web/src/steps/` and any page can show one. _Avoid:_ animation, slideshow.

**Experiment**: a small model inside a Lesson. The reader changes a few settings and the result follows at once. It lives in `web/src/experiments/`. _Avoid:_ simulation, demo, widget. A Blueprint is bigger: it has targets, and it can be solved.

**Language switch**: the bar on a data structure page that changes the language of its code. _Avoid:_ tabs, slider.

**Concept**: an idea that Lessons, Problems, Levels and Incidents are tagged with, the main one first, such as Closures. The list is in `web/src/concepts/concepts.ts`. _Avoid:_ topic (a Level's topics decide where its Star goes), tag.

**Pattern**: what people call the idea behind a Problem or the kind of bug in a Level, such as Debouncing or Off-by-one error, with a one-sentence definition. Only names from official docs, a textbook or a catalog such as CWE. The player sees it after solving or giving up. _Avoid:_ Concept (that's what an item is tagged with), topic.

**Skill**: one of the areas an engineer gets better at, such as Databases. Every Concept belongs to one, and an item trains the Skill of its first Concept. The list is in `web/src/concepts/skills.ts`. _Avoid:_ category, competency.

**Runner**: the part of the site that runs the player's code and its tests in their own browser.

**Practice**: playing a Level in Quick mode with nothing scored. Probes and wrong guesses are free, and solving it still lights the Star. _Avoid:_ easy mode, training.

**Scored round**: playing a Level in Quick mode for a best score out of 100. _Avoid:_ challenge, ranked.

**Quick mode**: playing a Level in the browser with Probes, then a Fix option or a Written fix. Trains diagnosis.

**Workbench**: playing a Level in your own editor: you write the fix and a regression test, then check it against the Hidden tests. Trains the live-coding loop.

**Round**: a small app played in the Workbench like a technical interview on a real codebase: a brief with several Bug reports and a feature to build, an hour on the clock, and Hidden tests for each task. Not a Level, and not on the map. _Avoid:_ challenge, take-home, kata.

**Incident**: something going wrong on a live service, played from its alert. The player reads the Evidence, finds the Fault, picks a fix and picks a Prevention. Not a Level, and it opens no Galaxy. _Avoid:_ outage, scenario (that's the script that records one).

**Evidence**: what an Incident gives the player to look through: logs, database tables, sometimes query plans, recent deploys and code. Reading it is free. CI records the logs, tables and plans by running the code.

**Lead**: a wrong line in a Level or an Incident that a good engineer might well suspect. It gets a reply of its own and costs less than other wrong lines.

**Pin**: a log line, row or deploy the player keeps beside the steps. Pins are never scored.

**Trail**: everything in an Incident's Evidence that mentions the name the player follows and has a time, in order. It never says what matters. _Avoid:_ timeline (that's the debrief's account of what happened).

**Prevention**: a change that would stop an Incident happening again, or catch it sooner. Several can be worth doing, so each one explains its trade-off.

**Code review**: a colleague's pull request to read, comment on, and approve or request changes to. The player then compares it with what a senior reviewer would write. Not a Level, and not on the map. In code it's a `Review`. _Avoid:_ PR game, audit, and Feedback (that's what visitors send us).

**Planted problem**: something in a Code review's pull request that a good reviewer would mention. CI proves each one is real, unless it's a nit. In code it's a `point`. _Avoid:_ Fault (a Level or an Incident has one), mistake, trap.

**Decoy**: a line in a Code review that looks wrong and is right, with a Hidden test that shows it. _Avoid:_ Lead (that one is wrong and only not the cause), trick.

**Comment kind**: what a comment in a Code review is about: correctness, security, performance, a missing test or taste. The player picks one for every comment.

**Severity**: whether a merge should wait for a comment, in the words reviewers use: _blocking_, _non-blocking_ or _nit_. A nit is something small that the author can ignore. _Avoid:_ priority, difficulty.

**Blueprint**: a system design problem you can run. The player repairs a weak design, a simulation plays a Rush against it, and the results show what broke. Not a Level, not scored, and it opens no Galaxy. _Avoid:_ diagram, simulation (that's the part that plays the Rush), Problem (those are code).

**Design step**: one of the five steps for working through any system design: requirements, rough numbers, API and data, overall design, bottlenecks and trade-offs. A Lesson teaches them, a Blueprint is worked through in them, and the names are in `web/src/system-design/designSteps.ts`. _Avoid:_ phase, stage (a Track has those), framework (in copy).

**Labs**: the section of the site where the Blueprints are. The player sees the word lab, and the code says Blueprint.

**System design interview**: an open system design question that the player answers in their own words, a Design step at a time, and then compares with a good answer. Nothing is scored or solved. It lives in `web/src/interviews/`. _Avoid:_ practice interview (too close to the page's name), mock interview, quiz, interview round (that's in the Workbench).

**Interview practice**: the page at `#/interviews` with every "Explain it" question, asked one at a time, the System design interviews, and links to the Problems and Code reviews. It lives in `web/src/interview-practice/`. _Avoid:_ flashcards, quiz.

**Interview plan**: what to do each day until an interview, made from the kind of job, the language or framework, the days left and the time a day. It lives in `web/src/interview-plan/`. _Avoid:_ course, schedule (it has no dates), study path (that's a Track).

**Rush**: the busy time a Blueprint plays against a design, such as an opening night. Every Blueprint has two, and the second is busier, with something breaking in the middle. The player sees its own name, such as the evening or the second night. _Avoid:_ round (that's a Workbench interview), load test.

**Run**: one Rush played against one design. The player can compare the latest Run with an earlier one, or start again from its design.

**Target**: something a Blueprint's design has to manage, such as answering 99 of 100 requests within 2 seconds. A Blueprint is solved when one design meets every Target in both Rushes.

**Reference fix**: the correct Fix option, shown with the best-practice notes after a Level is solved.

**Reference solution**: a Round's own answer, shown as a diff with a note on each task once every task passes or the player gives up.
