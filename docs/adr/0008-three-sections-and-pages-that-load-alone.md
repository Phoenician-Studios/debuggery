# 0008: Three sections, and pages that load alone

Status: Accepted (2026-12-23). The menu is replaced by [0018](0018-five-sections.md).

## Context

The site began as Bug Hunt. It now has Problems and Lessons too, and Java, Spring Boot, React and Angular lessons, data structures and algorithms, and videos are on the way. Three menu items already fill a phone's width, so a menu item per kind of content won't work.

The practice pages also ship as one download. Opening the list of lessons fetches the code editor and the text of every lesson and problem: 348 kB of gzipped JavaScript, against 139 kB for the map. Each new subject would make every page slower.

## Decision

**The menu has three sections, named for what you do there.**

| Section  | What you do                    | Address                                                                                                             |
| -------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Bug Hunt | Find the bug in someone's code | `#/`, `#/galaxy/<id>`, `#/bug-hunt/<level>`                                                                         |
| Problems | Write the code yourself        | `#/problems`, `#/problems/<id>`                                                                                     |
| Learn    | Read how it works              | `#/learn` for every Track, `#/lessons/track/<id>`, `#/lessons/<id>`, and `#/dsa` for data structures and algorithms |

- New content goes into one of these. A fourth section needs a decision that replaces this one.
- Learn lists Tracks: JavaScript and TypeScript, Java, Spring Boot, React, Angular, data structures, algorithms. A Track has a name, a one-line description and an ordered list of pages.
- Videos appear next to the Lesson on the same Concept, not in a section of their own.
- Concepts join the sections. A Lesson leads to Problems on its Concepts, a Problem leads back to the Lesson, and a solved Level will do the same.
- Bug Hunt stays the home page. A newcomer's first step is one easy Level, one click away.

**A page downloads what it shows.**

- Titles, summaries and tags are small and load with their list. The text and code of a Lesson, Problem or data structure load when that page opens, as one file per page.
- The editor loads on pages that have one. The type checker loads after the first edit.
- Every lazy page sits inside `LoadBoundary`, so a failed download has a way out.
- An address that worked keeps working.

## Consequences

- The Resources page planned in DEB-36 becomes part of Learn.
- Writing more content no longer slows down the pages that already exist. DEB-21 will hold that with a size limit in CI.
- Opening a page needs one more request than before, so there's a short wait where there used to be none.
- Catalogs return promises for a page's content, so screens need a loading state and tests have to wait for them.
