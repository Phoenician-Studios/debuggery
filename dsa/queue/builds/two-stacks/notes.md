A stack returns its items in reverse order. If you move them from one stack to another, they're reversed a second time, and they come out in the order in which they were added.

New items go on the `arriving` stack, and `dequeue` takes from `leaving`. Everything moves from `arriving` to `leaving` only when `leaving` is empty. If it moved earlier, new items would end up on top of older ones and leave before them.

One take can be slow, but each item is moved at most once. Spread over all the takes, the cost is O(1) for each, which is called the [amortized](/#/big-o/average-and-worst) cost. When this comes up in an interview, that argument is expected along with the code.
