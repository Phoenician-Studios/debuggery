## Explain it

Answer out loud before you open the points: **which problems call for a stack, and why?**

<details>
<summary>What a good answer covers</summary>

- The last item added is the first one out. Pop is O(1). So is push, though on an array that has to grow it's O(1) amortized.
- It fits whatever has to be closed or taken back in reverse order: brackets, undo, function calls.
- Recursion uses the call stack. When the input is too deep for that, a loop with a stack of your own does the same work.
- If you keep the stack sorted, which makes it a monotonic stack, it finds the next larger item for every item in O(n).
- It's the wrong choice for finding something further down, which is O(n).
- You also have to decide what a pop on an empty stack does.

</details>
