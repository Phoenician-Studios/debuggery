Two loops look at every square. A wet one that hasn't been seen starts a new puddle, and then the inner loop spreads out from it and marks everything it can reach. That's called a flood fill. It's a graph search in disguise: squares are the nodes, and there's an edge between two wet squares that share a side.

The order of visiting doesn't matter here, so `pop()` from a plain list is enough. Mark a square when you add it to the list, not when you take it out. Otherwise several neighbors add the same one, and the list grows far larger than the floor.

A function that calls itself for each neighbor is shorter, and works in every small test. On a flooded floor it goes tens of thousands of calls deep and ends with "Maximum call stack size exceeded".

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **could you do without the set of squares you've seen?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(r × c) on average, for r rows and c columns. The loops look at each square once, and each wet square looks at its four neighbors once.
- **Space:** O(r × c) at worst, when the whole floor is wet. The Set then holds every square. The result is one number.
- **The follow-up:** Yes, if the floor is made of lists you're allowed to change: dry each square as you add it to the list of squares to visit. Ask first, because the caller loses the plan. The worst case doesn't change, because that list can still grow with the floor.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
