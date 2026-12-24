# 0019: Players follow a name through an incident, and the page never says what matters

Status: Accepted (2026-12-24)

## Context

An order, a person or a folder turns up in the logs and in several tables of an Incident. Finding every mention meant typing it into the log filter and then reading each table. That's slow, and it's not the part worth practicing. Tools engineers use at work let you click a request id and see everything about it.

Making that easy could also give the answer away.

## Decision

- The player can select a name in the logs or a table. Every mention is marked, and each tab says how many it has. Nothing else is hidden, because what's missing can be the clue.
- Selecting a name also opens its **Trail**: everything with a time that mentions it, in order. It never appears on its own. It copies the evidence as it is, and doesn't point at values that differ or join one name to another. It says that something can have happened without the name being written down.
- Names are found in the Recording: short text values that turn up in more than one place. Plain numbers are left out, because a 5 in one table has nothing to do with a 5 in another. Nobody has to list names by hand, and existing Recordings work as they are.
- Names in the evidence can be clicked but aren't tab stops, since there can be hundreds. A list above the tabs does the same with a keyboard or a screen reader.

## Consequences

- The list of names has some that lead nowhere, such as a product or "declined". That's true of real evidence too.
- Mentions in the Code tab aren't marked. They're rare, and mostly in comments.
- An author who wants a plain number to be followed has to write it like an id, such as `F-2046`.
