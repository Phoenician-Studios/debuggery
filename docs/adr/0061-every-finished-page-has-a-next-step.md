# 0061: Every finished page has a next step

Status: Accepted (2026-12-26). Point 6, the invitation to sign in, is replaced by [0080](0080-playing-takes-an-account.md).

Adds to [0045](0045-previous-and-next-follow-the-list.md), and replaces point 3 of [0033](0033-solved-bugs-lead-to-lessons.md).

## Context

What a finished page led to was decided one kind of page at a time. Bugs, Problems and Lessons suggested the next one. Incidents, code reviews, labs and System design interviews suggested nothing in their own list, and the last item of every list was a dead end. Somebody with an interview plan was sent away from it.

A Lesson led straight to a bug that it explains. The title was left out, but whoever followed the link knew the cause before reading the bug report.

Nothing said that signing in keeps progress until somebody looked for it.

## Decision

1. A finished page has **one Next step**, on the only cream button at its end. Under it is what builds on the page, such as the Lesson behind a bug.
2. The Next step is **more of the same**: the next item in the list that isn't done, going back to any that were skipped. Lessons and data structure pages are read in order, so theirs is simply the next one.
3. **After the last one** it's something else. A Lesson leads to a Track that builds on its own. Everything else leads to whatever is half done, then to the first thing left in the order of the Progress page, and to Progress once it's all done.
4. **An interview plan comes first.** On a page that's in somebody's plan, the Next step is the next thing in the plan.
5. **It never hints at an answer.** Suggestions follow the order of a list, never the subject of what was just solved. A Lesson leads to a list of unsolved bugs in the same language and Skill, with at least two in it. When the next thing in a plan is a bug that the Lesson explains, the page leads back to the plan, and outside a plan it suggests something in another section.
6. **The invitation to sign in** is a box under the Next step, once three things are solved that an account keeps: bugs, incidents, code reviews and Problems. It isn't a dialog and takes no focus. "No thanks" hides it in this browser for good, and a reset of progress doesn't bring it back.

Putting the Lesson first would teach more, but it breaks up a run of bugs with reading, and not every bug has one. Inviting somebody after their first bug would ask before they know the site or have much to lose.

## Consequences

- Interview questions already led on, and the last one leads to Interview practice or the plan. That stays.
- A suggestion outside the list needs the titles of everything on the site. They're downloaded only after the last item or with a plan, so most pages don't wait for them.
- A new kind of page that can be finished uses `NextStep` in `web/src/next-step/`.
- Three is a guess. Nothing measures when people leave.
- Labs and Lessons don't count towards the invitation until an account saves them.
