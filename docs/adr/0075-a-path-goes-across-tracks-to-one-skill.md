# 0075: A Path goes across Tracks to one skill

Status: Accepted (2026-12-29), point 4 changed by [0076](0076-pages-follow-the-path-somebody-is-on.md)

Adds to [0037](0037-lessons-have-pages-of-their-own.md) and [0061](0061-every-finished-page-has-a-next-step.md).

## Context

A Track has every Lesson about one subject, in the order to read them. Work doesn't stay in one subject. Somebody who is on call for the first time needs a little debugging, a little SQL and a little system design, and has to practice on something that's broken. All of that is on the site, in five sections, and nothing says which parts belong together.

The interview plan does put pages from everywhere in one order, but for a date: it takes what interviewers ask about most and cuts it into days.

## Decision

1. A **Path** is an ordered list of pages from any Track and any section, chosen for one thing people do at work. It has a name, a sentence that says what the reader can do at the end, and no text of its own. `web/src/paths/paths.ts` has them.
2. A test holds every Path to these rules:
   - Every page exists and appears once.
   - At least a third of the pages are something to solve.
   - It ends in an incident, a code review or a lab, where the reader puts it together.
   - A Lesson never comes right before a bug, an incident or a code review that names it, because then the reader knows the cause before the report. It can come right after, as the explanation.
   - A Lesson comes after the ones it builds on, if the Path has them.
3. Paths are on Learn, above the subjects, and have no place in the menu. Each one has a page of its own at `/paths/<id>`, which the build writes, with the promise, the time, one button that goes on, and all the pages.
4. A Path saves nothing. It shows what the browser already knows is done, so a Lesson somebody read last month counts, and one page can count on several Paths. Nothing is locked, and there's no "current" Path to choose or leave.
5. A Path is only published when all of it is there. Learn never announces one.
6. The promise is something the reader can do, never a job or a certificate. A product can be in a Path, and isn't its subject.

|                | Follows     | Decides the order                | Ends                  |
| -------------- | ----------- | -------------------------------- | --------------------- |
| Track          | one subject | what builds on what              | with its last Lesson  |
| Path           | one skill   | what the skill needs first       | with a real situation |
| Interview plan | a date      | what interviewers ask about most | the day before        |

We considered making a Path a Track of its own, with new Lessons. The Lessons would say again what others already explain, and there would be two places to correct. We also considered groups of Tracks, which is what the categories on Learn are, but they don't say what to skip.

## Consequences

- A new Lesson or bug isn't on a Path until somebody puts it there. If it changes what a Path needs, the pull request changes the list too.
- A page doesn't know that somebody came from a Path. Its Next step still goes on in its own list or in the interview plan, so the way back to a Path is the Back button or Learn. If people get lost there, a Path has to become something the browser remembers.
- Learn downloads about 8 kB more, compressed, for the lists and what's done.
