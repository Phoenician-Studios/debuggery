Step through the list `size` items at a time and `slice` out each batch. `slice` stops at the end of the array by itself, so the smaller last batch needs no special case.

Two choices are worth saying out loud in an interview. `slice` copies, while `splice` would remove the items from the caller's array. And checking `size` first matters because a size of 0 would loop forever.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **could you start sending before all the batches are made?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n), where n is the number of items. Each one is copied into a batch once.
- **Space:** O(n), because the batches hold every item. That's the result itself, and beside it there are only a few variables. Interviewers differ on whether the result counts, so say which you mean.
- **The follow-up:** Yes, with a generator that yields one batch at a time. Then only one batch is in memory, which is O(`size`).

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
