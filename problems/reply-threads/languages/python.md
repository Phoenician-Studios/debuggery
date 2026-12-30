The solution doesn't copy a post. It wraps it in a `Thread`, together with a list of replies. `field(default_factory=list)` creates a new list for every thread. A dataclass refuses `replies: list[Thread] = []` with a `ValueError`, because all the threads would share that one list.

A dictionary keeps its keys in the order in which they were added, so the second pass can go through its values.
