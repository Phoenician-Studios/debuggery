> An **array** is a collection of items stored next to each other in memory, so any item can be read by its position in constant time. A **dynamic array** is one that grows as you add items.

Every slot is the same size, so the computer can work out where item 500 is with one multiplication and one addition. Reading item 500 takes as long as reading item 0.

That block has a fixed size, though. A dynamic array hides that. It asks for more slots than it needs, fills them as you add items, and moves to a bigger block when it runs out. This is the list you use every day in TypeScript, Java and Python.

## What matters most

- **Length and capacity are different numbers.** Length is how many items you have. Capacity is how many fit before the next move.
- **Growing has to multiply.** If the block doubles each time, adding `n` items copies fewer than `2n` items in total, so each add costs O(1) when you spread the total over all of them. That's its **amortized** cost. If it grew by ten slots each time, the total would be O(n²).
- **Amortized isn't always good enough.** The add that triggers a move copies everything, so that one is O(n). If you know the final size, ask for it up front.
- **The front is the slow end.** Inserting or removing there moves every other item. Doing it in a loop is a common way to write O(n²) by accident.
- **Neighbors are cheap to read.** Memory is loaded in small stretches, so walking an array is often much faster than following links around memory, even when both are O(n).
