> An **array** is a collection of items stored next to each other in memory, so any item can be read by its index in constant time. A **dynamic array** is an array that grows as you add items.

Every slot has the same size, so the computer can calculate where item 500 is: it multiplies the index by the size of a slot and adds the result to the address where the array starts. That's why reading item 500 takes as long as reading item 0.

The block of memory itself can't grow, because something else may be stored right behind it. A dynamic array works around that. It asks for more slots than it needs, fills them as you add items, and moves to a larger block when they run out. The lists that you use every day in TypeScript, Java and Python work this way.

## What matters most

- **Length and capacity are different numbers.** The length is how many items you have. The capacity is how many fit before the array has to move.
- **The capacity has to multiply.** If the block doubles each time, adding `n` items copies fewer than `2n` items in total. Spread over all the adds, that's O(1) for each, which is called the [amortized](/big-o/average-and-worst) cost. If the block grew by ten slots each time, the total would be O(n²).
- **A single add can still be slow.** The one that finds the block full copies every item, so it's O(n). If you know how many items are coming, ask for that capacity at the start.
- **The front is the slow end.** Inserting or removing there moves every other item. In a loop that adds up to O(n²), for example when a program keeps taking its next job from the front of a list.
- **Neighbors are fast to read.** The processor loads memory into its cache in small stretches, so the next items are often there before you ask for them. This is called cache locality. It makes walking through an array usually much faster than following links through memory, although both are O(n).
