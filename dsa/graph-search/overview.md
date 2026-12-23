Searching a graph means starting at one node and following connections until you've seen everything you can reach. The only real choice is which node to look at next. Take the one that has waited longest and you spread out in rings. Take the newest and you follow one path to its end before trying another.

## When to reach for it

- **Breadth first:** the fewest steps, moves or clicks, when every step counts the same.
- **Depth first:** whether something can be reached at all, how many separate groups there are, whether there's a loop, or what has to come before what.
- **Either one:** grids and mazes. A square is a node, and the squares next to it are its connections.
- **Neither:** steps with different costs. That's the page on shortest paths.

## What matters most

- **Mark a node as seen when you add it to the queue.** If you wait until you take it out, several neighbours can add it first, and the queue fills up with repeats.
- **For the path, remember where you came from.** Store the previous node for each one, then walk back from the end. Don't keep a copy of the whole path in the queue.
- **Loop over all the nodes to find separate groups.** One search only covers one group. Each time you find a node nobody has seen, that's a new group.
- **To find a loop when edges have a direction, "seen" isn't enough.** You need to know whether the node is on the path you're following right now. Meeting one that was finished earlier is fine.
- **Recursion can run out of stack.** A path of 100,000 nodes is too deep in all three languages. Use your own stack for graphs that large.
