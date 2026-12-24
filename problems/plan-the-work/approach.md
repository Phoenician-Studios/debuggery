The tasks form a graph. Each task is a node, and an edge leads to every task it waits for. To place a task, place everything it points at first, then add it to the end. This is called a topological sort. Package managers and build tools use the same idea to decide what to install or build first.

A task goes through three stages: not seen, being placed, placed. Two tasks can share something they wait for, and meeting a _placed_ task again is normal. Meeting one that's still _being placed_ means you followed the edges back to where you started. Such a circle is called a **cycle**, and a graph with one has no order that works. One "seen" set can't tell the two apart.

The other well-known way is to keep taking a task with nothing left to wait for. If you run out of those with tasks remaining, there's a cycle. This is called Kahn's algorithm. It avoids recursion, which matters if a chain can be many thousands of tasks long.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **several people can work at the same time. How would you find what they can do together?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(V + E) on average, for V tasks and E dependencies between them. Each task is placed once, and each dependency is followed once.
- **Space:** O(V) for the Maps, the result and the calls that are still open. In a long chain of tasks, there can be V open calls.
- **The follow-up:** Use Kahn's algorithm in rounds. All tasks that wait for nothing can be done together. Take them out, and the ones that now wait for nothing are the next group.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
