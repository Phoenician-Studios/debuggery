# 0012: Players write their own fix on JavaScript and TypeScript Levels

Status: Proposed (2026-12-23)

## Context

[0001](0001-levels-run-in-ci-not-the-browser.md) has players pick a Fix option in the browser, and keeps typing your own fix for the Workbench. Picking from a list trains recognising a fix, not writing one, and writing one is what an interview or a real bug asks for. [0005](0005-player-code-runs-in-the-browser.md) since gave the browser a Runner, and CI already proves that every JavaScript and TypeScript Level's tests pass in it with the correct fix.

## Decision

- Once the faulty line is found, a JavaScript or TypeScript Level offers two tabs: **Write the fix**, an editor holding the faulty file, and **Pick a fix**, the list of Fix options. Medium and hard Levels open on the editor. Easy ones open on the list, so a beginner isn't met by an editor first.
- Running a written fix runs the Visible tests first, then the Hidden tests once those pass. Passing both solves the Level.
- A written fix costs the same as a wrong Fix option only when it passes the Visible tests and fails a Hidden one. Code that doesn't run, runs too long or fails a Visible test is work in progress and costs nothing, and running the same code again isn't charged twice.
- Each Recording of a Level that runs in the browser carries its project: the source without markers, the Visible tests and the Hidden tests. It comes with the Recording, so it downloads only when the Level opens. The editor and the Runner download only once the faulty line is found.
- Java Levels, and any Level whose tests need more of Node than the Runner has (`"runsInBrowser": false` in level.json), keep the list only.
- Probes still come from CI, as 0001 says.

## Consequences

- The Hidden tests are readable in the browser's developer tools. That's fine for a practice game with nothing to win. The screen shows only their names, since an assertion would give the answer away.
- The player edits only the faulty file. Every correct fix today changes only that file. A Level whose fix spans files needs this revisited.
- The Runner doesn't check types, so a TypeScript fix with a type error that still passes the tests solves the Level. The Workbench, which runs `tsc`, is still the place for that.
- CI now also checks that each wrong Fix option fails when typed in as a written fix, so the browser judges a fix the same way Node does.
