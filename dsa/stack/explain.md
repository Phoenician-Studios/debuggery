## Explain it

Answer out loud before you open the points: **which problems call for a stack, and why?**

<details>
<summary>What a good answer covers</summary>

- The last item added is the first one out. Pop is O(1). Push is too, though on an array that has to grow it's O(1) amortized.
- It fits whatever nests, because the newest open thing has to be closed first: brackets, undo, function calls.
- Recursion uses the call stack. When the input is too deep for it, a loop with a stack of your own does the same.
- Keep a stack sorted, and it finds the next larger item for every position in O(n).
- It's the wrong choice for finding something further down, which is O(n). Decide what a pop on an empty stack does, too.

</details>
