Put the start in a queue. Take the first node out, add its neighbours that haven't been seen, and repeat. Everything one step away is handled before anything two steps away, so the first time you reach a node is by a path with the fewest steps.

One map does two jobs here. `cameFrom` holds the previous node for each node seen, so a node that's in the map has been seen. The start came from nowhere.

When you reach the goal, follow `cameFrom` back to the start and turn the list around.
