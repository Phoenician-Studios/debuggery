This problem is a version of **Chunk Array**, a common interview question.

The optimal solution uses **chunking**, which means splitting a sequence into consecutive parts of a fixed size, where the last part can be smaller. In this solution, each part is one batch of the mailing.

The algorithm works as follows:

1. If the batch size isn't a whole number of 1 or more, throw an error.
2. Set the current position to the start of the list.
3. While the position is inside the list, copy the items from there into a new batch, until the batch is full or the list ends. Then move the position forward by the batch size.

Without step 1, a size of 0 would cause an endless loop, because the position would never move. Apart from the batches, the algorithm only stores the current position, and it doesn't change the original list.

| Position | Batch   |
| -------- | ------- |
| 0        | ana, bo |
| 2        | cy      |

**Why it's optimal:** Every item has to be copied into a batch, so no solution can be faster than linear. This one copies each of the n items exactly once, so it takes O(n) time.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **could you start sending before all the batches are made?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n), where n is the number of items. Each one is copied into a batch once.
- **Space:** O(n), because the batches hold every item. That's the result itself, and beside it there are only a few variables. Interviewers differ on whether the result counts, so say which you mean.
- **The follow-up:** Yes, with a generator that yields one batch at a time. Then only one batch is in memory, which is O(`size`).

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
