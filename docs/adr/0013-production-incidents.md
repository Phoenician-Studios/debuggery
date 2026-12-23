# 0013: Production incidents are recorded like Levels, and stay off the path to a Galaxy

Status: Proposed (2026-12-23)

## Context

Levels are short, and a working engineer gets through one quickly. The harder part of the job is a problem on a live service, where nobody hands you the right file: you have an alert, some logs, a database and a list of deploys, and you have to connect them. Debuggery should train that too, without putting off people who are just starting.

A real incident would need live servers. It also ends in questions with more than one good answer, which we can't grade as free text without paying for a model.

## Decision

- An **Incident** has its own folder, `incidents/<id>/`, and its own page, `#/incidents/<id>`, inside Bug Hunt. It isn't a Level.
- Its evidence is real. A small service runs in CI against a simulated clock and a stand-in for the outside world, and the logs and tables on the page are what that run left behind. As with Levels ([0001](0001-levels-run-in-ci-not-the-browser.md)), the browser only plays the Recording back.
- The shipped tests pass, because that's how bugs reach production. Hidden tests fail on the shipped code and on every wrong fix.
- There are three steps: find the line, pick a fix, pick a Prevention. The last one is a single pick with a trade-off for every option, and the second-best answer earns most of the points.
- A wrong line that a good engineer might suspect is a **Lead**. It gets a reply that says what it does and doesn't explain.
- It has to be playable by someone who has never been on call:
  - Each kind of evidence starts with a sentence on what it is and how to read it.
  - Hints are free, and the last one says which file to look in.
  - The page offers an easier bug, and nothing suggests an Incident on a first visit.
  - Its score is saved, but it lights no Star and opens no Galaxy.

## Consequences

- Incidents cost nothing to host, and any number of people can play one.
- Scores are saved next to the Levels' ([0006](0006-players-save-progress-with-github.md)), with no change to the database. An Incident can't share an id with a Level, and a test checks that.
- [0002](0002-quick-mode-and-workbench.md) doesn't apply. An Incident can't be played in the Workbench yet, and the player picks a fix instead of writing one.
- An Incident is much more writing than a Level. Its story, evidence and false trails are agreed as an outline before anyone writes the code.
- The player can't run new queries or ask for more logs. Everything needed has to be in the Recording, and so do believable things that turn out not to matter.
