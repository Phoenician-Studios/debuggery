# 0018: Five sections in the menu

Status: Accepted (2026-12-23). The menu is replaced by [0056](0056-the-menu-follows-what-you-came-to-do.md).

Replaces the menu in [0008](0008-three-sections-and-pages-that-load-alone.md). The rest of that record, one download per page, still holds.

## Context

Incidents could only be found on the map and under it, and the ticket sale only on the Problems page. Those are the parts an experienced engineer would come for, and the menu mentioned neither. Nothing showed what someone had done across the whole site.

## Decision

| Section   | What you do there                           | Address                                              |
| --------- | ------------------------------------------- | ---------------------------------------------------- |
| Bug Hunt  | Find and fix the bug in a small program     | `#/bug-hunt`, `#/galaxy/<id>`, `#/bug-hunt/<level>`  |
| Incidents | Find out why a live site is misbehaving     | `#/incidents`, `#/incidents/<id>`                    |
| Labs      | Change a system's design and put it to work | `#/labs`, `#/blueprints/<id>`                        |
| Learn     | Read how something works, and write it      | `#/learn`, `#/lessons/…`, `#/dsa`, `#/problems/<id>` |
| Progress  | See what's done, half done and next         | `#/progress`                                         |

- Problems belong to Learn, where you write what you just read about. They have a door of their own near the top of that page, because few people would look for them under that name.
- On phones the menu is a bar at the bottom. It's hidden while a Level, Incident, Problem or Blueprint is open, so the work gets the room. The link back leads to a page that has it.
- Progress counts solving and reading apart, and says nothing about skill. Having read a lot isn't the same as being able to do it.
- Every address that worked keeps working.

## Consequences

- Labs opens with a single Blueprint, so its page shows that one instead of a list. A second one turns it into a list.
- Problems are one click further away than before.
- `web/src/addresses/place.ts` decides which section a page belongs to. A new kind of page has to be added there.
- Incidents and Blueprints don't save half-finished work, so Progress can't list those as left half done yet.
