# 0076: Pages follow the Path somebody is on

Status: Accepted (2026-12-29)

Adds to [0061](0061-every-finished-page-has-a-next-step.md), and replaces the part of point 4 in [0075](0075-a-path-goes-across-tracks-to-one-skill.md) that says a Path saves nothing.

## Context

A page didn't know that somebody came from a Path. The first Lesson of "On call" led to the next Lesson of its Track, which isn't on the Path, and from there everything stayed in that Track. Somebody who pressed the one button at the end of each page was off the Path after a single page, and only Learn led back.

## Decision

1. Following a page from a Path makes that the **Path somebody is on**. The browser remembers its id, and nothing else: what's done still comes from the pages themselves. Opening the menu of a link counts as following it, because that's how many people open a new tab, and the browser doesn't say what they chose.
2. On every page of that Path, the Next step is the next page of the Path that isn't done, going back to any that were skipped. Under the button is a link to the whole Path. Pages that aren't on it keep the Next step of their own list. After a bug, playing the next one for a score is offered only when a bug is next.
3. **What somebody followed last decides** between a Path and an interview plan. Following a page from a Path puts the Path first, and following one from the plan leaves the Path.
4. **It never hints at an answer**, as before. The order of a Path keeps a Lesson away from the bug, incident or code review it explains, but only between neighbors. When what's between them is already done, a Lesson leads back to the Path instead of to something to solve. So does any page once the rest is done.
5. Resetting progress forgets the Path, and accounts don't save it.

We considered putting the Path in the address of each page, such as `?path=on-call`. It would last exactly as long as somebody keeps following links, but every page would have two addresses, and what somebody shares would bring others onto a Path they never chose. We also considered forgetting the Path when the tab closes. A Path takes hours, so most people come back to it on another day.

## Consequences

- Somebody who left a Path halfway and opens one of its pages from Learn weeks later is led along the Path again. The label says so, and the link under it shows where that goes.
- A page on somebody's Path downloads the titles of everything on the site, as it already does with an interview plan. Until they're here, the button shows the next one in the list.
- There's no button to leave a Path. Following another one, or a page of the interview plan, changes it.
