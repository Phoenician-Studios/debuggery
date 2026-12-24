Two stacks and the current state are all you need. Undo and redo are mirror images: one takes from the past and puts the current state in the future, and the other goes the opposite way.

Emptying the future after a new change is the rule people forget. Without it, redo brings back text that belonged to another version, and puts it on top of what was just typed.

Check the length of the stack, and not whether the state you took off is truthy. An empty text, 0 and `false` are perfectly good states. The very first state of an editor usually is an empty text.

The limit drops from the front, because that's the oldest. `shift()` moves everything else along one place, which doesn't matter for a hundred steps.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what would you do if one state were very large?**

<details>
<summary>What a good answer covers</summary>

- **Time:** `undo` and `redo` are O(1), amortized because the arrays have to grow now and then. `change` is too, until the history is full. From then on `shift` moves the others along, so it's O(k), where k is `limit`. A circular buffer would make it O(1).
- **Space:** O(k) states: at most `limit` in the past and the future together, and the current one.
- **The follow-up:** Store what each change did and how to reverse it, and not a full copy of the state. Then the space depends on the size of the changes.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
