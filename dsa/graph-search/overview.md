> **Breadth-first search** (BFS) visits a graph in rings: everything one step from the start, then everything two steps away. **Depth-first search** (DFS) follows one path to its end before it goes back and tries another.

Both start at one node and follow the edges until they've visited everything that they can reach. They differ only in which node comes next. A breadth-first search takes the node that has waited longest, and a depth-first search takes the newest one.

## When to use which

- **Breadth first:** to find the fewest steps, moves or clicks, when every step counts the same.
- **Depth first:** to find out whether something can be reached at all, how many separate groups there are, whether there's a cycle, or what has to come before what.
- **Either one:** for grids and mazes. Each square is a node, and the squares next to it are its neighbors.
- **Neither:** when the steps have different costs. The page on [shortest paths](/#/dsa/shortest-path) covers that.

## What matters most

- **Mark a node as seen when you add it to the queue.** If you wait until you take it out, several neighbors can add it before that, and the queue fills up with repeats.
- **To get the path, store where you came from.** Keep the previous node for each one that you reach, and walk back from the goal at the end. A copy of the whole path for each entry in the queue would take far more memory.
- **To find separate groups, start from every node.** One search covers only the group that it starts in. Each time you come to a node that no search has visited, you've found a new group.
- **To find a cycle when the edges have a direction, "seen" isn't enough.** You've found one only if the node is on the path that you're following right now. A node that was finished earlier can be reached by a second path without any cycle.
- **Recursion can run out of stack.** A path of 100,000 nodes is too deep in all three languages with their usual settings. For graphs that large, use a stack of your own. Mark a node there when you take it out, because that keeps the search depth first. The same node can then be on the stack more than once, so skip it if you've already seen it.
