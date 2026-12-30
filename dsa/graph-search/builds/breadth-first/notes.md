Put the start in a queue. Then take the first node out, add those of its neighbors that haven't been seen, and repeat. Everything one step away is visited before anything that's two steps away, so the first path that reaches a node has the fewest steps.

The map of previous rooms has two jobs here. It stores the previous room for each room that was reached, and at the same time it tells you which rooms have been seen, because those are the ones it contains. The start has no previous room.

At the goal, follow that map back to the start, and then reverse the list.
