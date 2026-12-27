This problem is closely related to **Design Browser History**, a common interview question, where the back and forward buttons take the place of undo and redo.

The solution uses two **stacks**. A stack is a collection where the last item added is the first one removed, known as LIFO (last in, first out). Adding an item is called pushing, and removing it is called popping. In this solution, the undo stack contains the states before the current one, and the redo stack contains the states that were undone. A stack fits because the most recent change is always the first one to undo.

The methods work as follows:

- `change` pushes the current state onto the undo stack, makes the new state the current one, and empties the redo stack. If the undo stack then has more states than the limit, the oldest one is removed from the bottom.
- `undo` pushes the current state onto the redo stack, and pops the undo stack to get the new current state.
- `redo` pushes the current state onto the undo stack, and pops the redo stack to get the new current state.

`undo` and `redo` do nothing if the stack that they pop from is empty. To find that out, the solution checks the size of the stack. The popped state itself can't tell, because an empty string and 0 are valid states.

A new change has to empty the redo stack. The states in it belong to a version that the new change has replaced, and redoing one of them would overwrite that change.

| Call           | Undo stack | Current | Redo stack |
| -------------- | ---------- | ------- | ---------- |
| `change('H')`  | `''`       | H       |            |
| `change('Hi')` | `''`, H    | Hi      |            |
| `undo()`       | `''`       | H       | Hi         |
| `redo()`       | `''`, H    | Hi      |            |

**Why it's faster than brute force:** The brute-force solution stores all the changes, and undoes the last one by applying the others again from the beginning. That takes O(n) time for n changes. With two stacks, `undo` and `redo` only move one state from one stack to the other, which takes O(1) amortized time.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what would you do if one state were very large?**

<details>
<summary>What a good answer covers</summary>

- **Time:** `undo` and `redo` are O(1), amortized because the lists behind the stacks have to grow now and then. `change` is too, until the history is full. From then on, each change also removes the oldest state from the bottom of the stack. In an array, that moves all the others, so it's O(k), where k is `limit`. In a **deque**, a queue that can add and remove items at both ends, it's O(1).
- **Space:** O(k) states: at most `limit` in the past and the future together, and the current one.
- **The follow-up:** Store what each change did and how to reverse it, and not a full copy of the state. Then the space depends on the size of the changes.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
