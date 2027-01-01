# 0062: The home page has one first step

Status: Accepted (2026-12-26). What it says about returning players is replaced by [0082](0082-the-home-page-is-the-same-for-everyone.md). The first bug takes an account since [0080](0080-playing-takes-an-account.md), and the tiny one doesn't.

Replaces what [0014](0014-a-home-page-before-the-map.md) says about returning players, and what [0019](0019-the-home-page-shows-the-work.md) says about the contents of the home page. That there is one, where it is, and the tiny bug on it stay.

## Context

The home page had 11 links that start something, beside the tiny bug. A new visitor had to choose before knowing what any of it was.

For somebody coming back, it only knew about bugs. Someone in the middle of an incident was sent to their next bug, and someone who had opened a bug and left was treated as new, because a bug saves nothing until it's solved.

The two previews lower down also gave something away. The log lines of one order showed most of what there is to find in that incident. The two runs of the ticket sale showed that more servers don't help, which is part of what the lab is for.

## Decision

1. A new visitor gets one button, to the first bug in Bug Hunt. The tiny bug stays beside it, or under it on a phone, for somebody who'd rather try something before leaving the page. Solving it leads to the same first bug. Nothing else at the top starts anything.
2. Somebody who has played before gets a card in place of both, with one button: whatever they had open last if it isn't done, or else what follows it. Without that, it's something half done, and then what comes next, as on Progress ([0052](0052-progress-leads-with-what-to-do-next.md)).
3. An interview plan goes before all of that. What they were doing is then a link under it.
4. The browser remembers the one bug, incident, code review, problem, lab, interview or lesson that was open last, and nothing older. It has no date, it isn't sent to the account, and a reset deletes it.
5. Having only opened a lesson doesn't make somebody a returning player. A search engine may have brought them, and they still don't know what the site is.
6. Being signed in changes only the greeting, which has the player's name.
7. Below that is one list of the sections, in the menu's order ([0060](0060-the-menu-follows-what-you-came-to-do.md)). Each has the title of one thing in it, because titles describe a symptom or a task and never the cause. There are no previews.

Two simpler tops were compared. With only the tiny bug, there was no button to say where to start. With only the button, nothing on the page could be tried. This has both, and the button is the only cream thing on the screen until the tiny bug is solved.

## Consequences

- A visitor can start with one click or practice without leaving the page, and needs no account for either.
- An experienced engineer finds the hard things by their titles and not in a preview.
- The card needs the titles of everything on the site, so it downloads by itself, and only for a returning player.
- On another device, a signed-in player goes on with what comes next and not with what they had open, because that stays in the browser.
