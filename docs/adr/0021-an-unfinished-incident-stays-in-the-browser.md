# 0021: An unfinished incident stays in the browser, as what the player did

Status: Accepted (2026-12-24)

Completes [0018](0018-five-sections.md), which noted that Incidents don't save half-finished work.

## Context

An Incident takes up to 20 minutes, and closing the page lost everything. There was also nowhere to write down a guess, although saying what you think is going on, and then testing it, is most of the work.

## Decision

- The browser keeps the player's actions, in order, and their notes. Opening the Incident does the same actions again. So the saved data can't describe a state the game doesn't have, and scoring stays in one place.
- It also keeps a fingerprint of the Recording. If anything in the Incident has changed, even the wording, the saved investigation is dropped, because a line number, a Pin or a note may no longer fit.
- There's one notes field. It's optional and never scored, and the debrief shows it above the real explanation. We don't grade free text ([0013](0013-production-incidents.md)), and a form with a box for every step would feel like homework.
- It isn't saved to the player's account. That would put free text in our database, and [0006](0006-players-save-progress-with-github.md) keeps only progress there.

## Consequences

- Progress lists unfinished Incidents.
- Opening a resolved Incident shows its debrief again. "Start over" clears it, and the best score stays.
- An investigation started on one device can't be finished on another.
- Fixing a typo in an Incident restarts it for anyone in the middle of it.
