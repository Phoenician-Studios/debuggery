> **Backtracking** is a way to search for a solution one choice at a time. When a choice can't lead to a solution, you undo it and try the next.

It's how you'd solve a maze with a finger on the paper, or a sudoku with a pencil and an eraser.

It tries everything, so it's slow by nature. What makes it usable is giving up early, which is called **pruning**.

Both builds answer the same question: which items on a price list add up to exactly 9?

## When to reach for it

- The question asks for all the ways, all combinations or all arrangements.
- You have to fill something in under rules: seats, a timetable, a puzzle.
- The input is small. If n is 20 or less, trying everything is probably what's expected. If it's thousands, look for something else.
- If you only need how many ways, or the best one, dynamic programming is often much faster.

## What matters most

- **Every recursive version answers three questions.** When am I done? What can I choose now? How do I take it back?
- **Undo exactly what you did.** One change before the call, one undo after it. Returning early between the two leaves a mess for every later choice.
- **Copy an answer when you save it.** If you save the list you're still changing, all your answers end up being the same empty list.
- **Give up as early as you can.** Check a rule before going deeper. If prices are sorted and this one is too much, so are all the ones after it.
- **Only look forward to avoid repeats.** Starting from the next item means you find bread and jam once, and never jam and bread as well.
