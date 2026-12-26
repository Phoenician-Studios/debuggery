# 0049: Incidents and code reviews have pages of their own

Status: Accepted (2026-12-26)

Carries out point 5 of [0047](0047-one-module-for-addresses-and-pages-for-topics.md) for incidents and code reviews, the way [0048](0048-a-problems-page-starts-with-the-task.md) does for Problems.

## Context

An incident and a code review were still at addresses behind `#/`, so a link to one showed the home page's preview. They can't simply copy what a Problem's page does. An incident's logs, tables, deploys and code are made to be searched, pinned and followed, and there are up to 88 log lines alone. Both also change a lot once somebody has started: an incident has three steps, and a review that was sent shows its results above the code.

## Decision

1. An incident has a page at `/incidents/<id>` with the alert, the difficulty, how long it takes, the steps, and how much evidence of each kind there is. The evidence itself comes with the app, because it's of little use without the tools to look through it.
2. A code review has a page at `/reviews/<id>` with the project, the author's description and the changed files. The diff is the task, so all of it is there except the long unchanged parts, which are folded away as before.
3. The app takes both pages over. Everything a player did waits for it, and nothing above the alert or the description changes when it arrives.
4. For the same reason, someone who comes back halfway keeps the alert at the top. On a laptop, the question of the step they're on is under it, and moves to the top from the next step on.
5. `pnpm build` stops when an incident's page has one of its topics, or a sentence from its hints, Leads, fixes, Preventions, timeline or debrief. For a review it looks for the problems, the lines that only look wrong, the takeaway and the code the author changed afterwards. The words that a page needs are now listed by address in `tools/pages/neededWords.ts`.

## Consequences

- To say more about the evidence on an incident's page, change `EvidenceContents.tsx`, and keep out what only the evidence should tell, such as the names of its tables.
- Without scripts, somebody can read the changes of a pull request but not the unchanged lines around them.
- A review's page is about 9 kB compressed, most of it colored code. The app needs it anyway.
