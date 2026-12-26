# 0060: The menu follows what a visitor came to do

Status: Accepted (2026-12-26)

Replaces the menu in [0018](0018-five-sections.md), and what [0035](0035-code-reviews-have-planted-problems.md) and [0036](0036-interview-practice.md) say about their place in it. That solving and reading are counted apart still holds.

## Context

The menu had five sections, and the site had eight. Code review was marked as part of Bug Hunt, and Problems and Interview practice as part of Learn, so somebody looking for one of them had to know that or find the footer. Profile, Settings and Support are about to need a place too. A phone has room for five.

The menu was also easy to miss. On a computer it was gray text without a bar, and it scrolled away with the page.

[journeys.md](../journeys.md) follows four visitors through the site: on a first visit, coming back, preparing for an interview, and having just signed in. They come to practice, to read, to prepare for an interview or to see where they were.

## Decision

1. The menu is **Practice, Learn, Interviews, Progress and More**, in that order, on every screen.
2. Practice opens the sections with something to solve, each with a line on what you do there: Bug Hunt, Incidents, Code review, Problems and Labs. A new kind of practice goes in there and not in the bar.
3. Interviews is Interview practice, with the plan. The link to somebody's own plan stays in the header ([0038](0038-interview-plan.md)).
4. Progress says what to do next. Profile says who you are and what you've done, and goes under the player's name, where Account is now.
5. Settings and Support go under More, with Feedback and Privacy. All of them work without an account, so they can't be under the player's name. Each link is added with its page.
6. The menu is a solid bar. On a computer it stays at the top of pages to read or browse. It scrolls away where there's something to solve, because the code needs the room. On a phone the bar at the bottom works as it did: always there, except while something is being solved.
7. No address changes.

The other choice was all eight sections in a row. That's one click less to each of them on a computer. It leaves no room for a ninth, small laptops and tablets would need a shorter version, and a phone would still hide four behind More.

## Consequences

- Bug Hunt, Incidents and Labs are one click further away than before, except from the home page and Progress, which link to them. Code review and Problems can be found from every page that has the menu.
- Problems, Code review and Interview practice no longer have a link back to the section they were part of.
- Whatever is pinned to the top of a page has to start under the header, at `--pinned-header`.
- `web/src/addresses/place.ts` still decides which section a page belongs to.
