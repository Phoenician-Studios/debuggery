Two stacks and the current state are all you need. Undo and redo are mirror images: one takes from the past and puts the current state in the future, and the other goes the opposite way.

Emptying the future after a new change is the rule people forget. Without it, redo brings back text that belonged to another version, and puts it on top of what was just typed.

Check the length of the stack, and not whether the state you took off is truthy. An empty text, 0 and `false` are perfectly good states. The very first state of an editor usually is an empty text.

The limit drops from the front, because that's the oldest. `shift()` moves everything else along one place, which doesn't matter for a hundred steps.
