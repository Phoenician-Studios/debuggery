This problem is a version of **Number of Islands**, a common interview question, with puddles instead of islands.

The optimal solution uses **flood fill**, an algorithm that starts at one cell of a grid and finds every cell that's connected to it and has the same property. In this solution, the cells are the wet squares, and two of them are connected if they touch at a side.

The algorithm goes through the floor row by row. Whenever it comes to a wet square that it hasn't seen yet, it does the following:

1. Add 1 to the number of puddles.
2. Mark the square as seen, and push it onto a stack.
3. Pop a square from the stack. For each of its four neighbors that's wet and hasn't been seen yet, mark the neighbor as seen and push it onto the stack.
4. Repeat step 3 until the stack is empty.

Every square of the puddle has been seen by then, so none of them is counted as a new puddle. Neighbors outside the floor count as dry.

A set stores the squares that have been seen, so checking a square takes O(1) time on average. A square is marked when it's pushed, and not when it's popped, because several of its neighbors could push it again in the meantime.

These are the wet squares in the example, with their row and column counted from 0:

| Square | Seen before? | Found with it | Puddles |
| ------ | ------------ | ------------- | ------- |
| 0, 0   | no           | 0, 1 and 1, 0 | 1       |
| 0, 1   | yes          |               | 1       |
| 1, 0   | yes          |               | 1       |
| 1, 3   | no           | 2, 3          | 2       |
| 2, 3   | yes          |               | 2       |

A recursive function could do the same without a stack of its own, but it would need an open call for every square on its path. With 100,000 wet squares, that can overflow the **call stack**, which stores the calls that haven't finished yet.

**Why it's faster than brute force:** The brute-force solution runs a complete flood fill from every wet square, so it finds each puddle once for every square in it. With r rows and c columns, that takes O((r × c)²) time in the worst case. Here, each square is pushed at most once, so the algorithm takes O(r × c) time on average.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **could you do without the set of squares you've seen?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(r × c) on average, for r rows and c columns. The loops look at each square once, and each wet square looks at its four neighbors once.
- **Space:** O(r × c) at worst, when the whole floor is wet. The set then holds every square. The result is one number.
- **The follow-up:** Yes, if the floor is made of lists you're allowed to change: dry each square as you push it onto the stack. Ask first, because the caller loses the plan. The worst case doesn't change, because the stack can still grow with the floor.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
