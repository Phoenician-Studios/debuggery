# Glossary

The words we use in code, copy, tickets and pull requests. Each entry lists words to avoid.

**Arcade**: the Debuggery site as a whole, a set of short games that share one engine. _Avoid:_ platform (in copy), app.

**Game**: one way of playing inside the Arcade, such as Bug Hunt. _Avoid:_ mode (that word is for Quick mode and Workbench).

**Bug Hunt**: the game where you track down a real bug in a short program.

**Level**: one puzzle in a game: a small runnable project with one bug, its Bug report, Probes, Fix options and an explanation. _Avoid:_ challenge, kata, exercise.

**Galaxy**: all the Levels for one language, or two that belong together. _Avoid:_ world, track, course.

**Constellation**: the Levels in a Galaxy that are about the same kind of problem, such as Async. _Avoid:_ category, chapter.

**Star**: a Level's place on the map. It's _lit_ once the Level is solved.

**Star index**: the list beside the map, with every link the map has. _Avoid:_ sidebar, menu.

**Bug report**: what a user or teammate saw go wrong, written the way they would file it. It describes symptoms, never the cause.

**Probe**: a point in a Level's code where the player can look at what really happened, such as a variable's value or how many queries had run. Using one costs points. _Avoid:_ hint (a probe shows facts, not advice).

**Hit**: one time the program passed a Probe while it was recorded. A Probe can have zero, one or many Hits, each with a step number so their order is visible.

**Recording**: the file CI writes for each Level after running its real code: the code to show, every Probe's Hits and the Fix options. The game only ever plays back Recordings. _Avoid:_ snapshot, fixture.

**Fault**: the line where the bug is. The player names it before choosing a fix.

**Fix option**: one of the fixes offered in Quick mode. Exactly one is correct. The others are near-misses that CI has proven still fail.

**Visible test**: the test a Level ships with. It reproduces the Bug report and fails until the bug is fixed.

**Hidden test**: a test the player doesn't see, used to check that a fix is right and not only that it makes the Visible test pass.

**Quick mode**: playing a Level in the browser with Probes and Fix options. Trains diagnosis.

**Workbench**: playing a Level in your own editor: you write the fix and a regression test, then check it against the Hidden tests. Trains the live-coding loop.

**Reference fix**: the correct Fix option, shown with the best-practice notes after a Level is solved.
