# 0071: Values from the run sit beside the code

Status: Accepted (2026-12-27)

## Context

A Probe used to be a yellow button between two lines of code. That had two problems:

- It broke up the code that the player was trying to read. A program of 12 lines could have two boxes in it before anyone had asked for a value.
- It pointed at the bug. Of the 79 Probes on the site, 54 are within two lines of the Fault, because that's where the interesting values are. A player could find the area without reading anything.

We compared three designs on real Levels: a quiet gray line in the same place, a small marker in the margin like an editor's breakpoint, and a list beside the code. The first two are calmer, but they still show where to look.

## Decision

- While the player looks for the line, nothing sits between the lines of code unless they opened it there themselves.
- Where the desk has a column of its own, from 76rem, it holds a list called "Values from the run". Every Probe is in it, in the order of the code, with the line it belongs to. Values open inside the list, so opening one moves no code. Pointing at an entry marks its line.
- In a narrower window there's no room for the list. One button in the bar under the code, "Inspect a value", offers the same choices, and the value opens at its line. That includes laptops between 64 and 76rem, where the list would push the Bug report out of view.
- While the player fixes the bug, the list is there at every width, because an editor can take the place of the code.
- Once the bug is fixed, every value shows at its line. By then it explains the bug and gives nothing away.
- In a scored round, every button shows what it costs before it's pressed.

## Consequences

- The list still names lines, so it hints at where to look. It just isn't in the way any more, and a player who doesn't want the hint can leave it alone.
- A value and its line are further apart on a wide screen. Marking the line makes up for that.
- The list and the button under the code offer the same Probes in two ways, so a change to one usually needs a change to the other.
