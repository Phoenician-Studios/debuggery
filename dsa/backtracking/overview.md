> **Backtracking** is a way to search for a solution one choice at a time. When a choice can't lead to a solution, you undo it and try the next.

It's how you'd solve a sudoku with a pencil and an eraser: write a number, go on, and when nothing fits any more, go back to the last choice and try another number.

In the worst case, a backtracking search goes through every combination, so it's slow for large inputs. What makes it usable is that it can give up early on choices that can't work, which is called **pruning**.

Both builds answer the same question: which items on a price list cost exactly 9 together?

## When to use it

- The question asks for all the ways, all combinations or all arrangements.
- Something has to be filled in according to rules, such as seats, a timetable or a puzzle.
- The input is small. 20 items have about a million combinations, and trying them all is fine. If the order matters as well, about 10 items is the limit, because 20 items can be put in more orders than a computer could try in 700 years. For thousands of items, look for another approach.
- If you only need the number of ways, or the best one, [dynamic programming](/#/dsa/dynamic-programming) is often much faster.

## What matters most

- **Every recursive version answers three questions.** When is an answer complete? What can I choose now? How do I undo the choice?
- **Undo exactly what you did.** Each change before the call needs its undo after it. If the function returns between the two, the change stays, and every later choice starts from the wrong state.
- **Copy an answer when you save it.** If you save the list that you're still changing, all your answers are the same list, and it's empty at the end.
- **Give up as early as you can.** Check the rules before you go deeper. If the prices are sorted and this one is too high, all the later ones are too high as well, so the loop can end.
- **To avoid repeats, only look forward.** If each choice starts after the last one, you find "bread and jam" once, and never "jam and bread" as well.
