The two stacks are `ArrayDeque`s, which add and remove items at both ends in O(1) amortized time. The undo stack needs both ends: states are pushed and popped at the end, and the oldest one is removed from the front. So `change` takes O(1) amortized time too, even if the history is full.

An `ArrayDeque` doesn't accept `null`, so a state can't be `null` here.
