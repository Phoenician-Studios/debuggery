# 0033: A solved bug leads to its lesson, and a lesson leads to a bug

Status: Accepted (2026-12-24), point 3 replaced by [0061](0061-every-finished-page-has-a-next-step.md)

## Context

Somebody who had just fixed a bug got two paragraphs about it and a link to the next one. The lesson that explains the idea properly was somewhere under Learn, with nothing pointing to it. The other way around, a lesson on Java, Spring or databases ended with nothing to try it on, because the coding problems are in TypeScript.

Levels and Lessons share Concepts, but a Concept is too broad for this. `references` covers a shared array and a lost `this`, and those need different lessons. A link that's nearly right wastes the time of the person who follows it.

There's also a reason to be careful. The lists never show what a Level is about, because that gives the bug away.

## Decision

1. Each Level lists the Lessons that explain its cause in `level.json`, picked by hand, the best one first. Incidents already do. The list is empty when no Lesson explains it well enough yet.
2. The links show up once the Level or incident is solved, never before.
3. A Lesson ends with the easiest unsolved Level that it explains. It says that the bug comes from this idea and doesn't give the title.
4. A Lesson doesn't lead to incidents. Finding out what kind of trouble it is makes up most of an incident.

## Consequences

- A reader who comes to a Level from its Lesson knows the kind of cause and still has to find the line and the fix. It counts for a score like any other, because trying out what you've just read is worth more than a fair comparison between scores.
- The empty lists show which Lessons are missing. Today those are about dates, regular expressions, JSON and SQL injection, among others.
- A new Lesson that explains an existing Level gets added to that Level's list, and the Level is recorded again.
