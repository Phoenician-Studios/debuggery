This problem is a version of **Course Schedule II**, a common interview question, with tasks instead of courses.

The optimal solution uses a **topological sort**. A topological sort is an ordering of the nodes of a directed graph in which every edge points from an earlier node to a later one. It exists only if the graph has no **cycle**, which is a path that leads back to the node where it started. In this solution, the nodes are the tasks, and an edge points from each task to every task that has to wait for it.

The sort uses a **depth-first search** (DFS), which follows one path to its end before it goes back and tries another. The algorithm goes through the list and places each task with these steps:

1. If the task has already been placed, skip it.
2. If the task is still in progress, the search has come back to it, so there's a cycle. Throw an error.
3. If no task has this name, throw an error with the name.
4. Mark the task as in progress, and place every task that it waits for, using the same steps.
5. Mark the task as placed, and add it to the end of the order.

A task is only added after everything that it waits for, so the order is always correct. One map finds a task by its name, and another stores whether a task is in progress or placed. Both lookups take O(1) time on average.

In the example, the first task in the list is `load van`:

| Task       | What happens                      | Order                                    |
| ---------- | --------------------------------- | ---------------------------------------- |
| load van   | waits for pack boxes and rent van |                                          |
| pack boxes | waits for buy tape                |                                          |
| buy tape   | waits for nothing, so it's placed | buy tape                                 |
| pack boxes | is placed                         | buy tape, pack boxes                     |
| rent van   | waits for nothing, so it's placed | buy tape, pack boxes, rent van           |
| load van   | is placed                         | buy tape, pack boxes, rent van, load van |

The other tasks in the list have been placed by then, so they're skipped.

**Why it's faster than brute force:** The brute-force solution tries every possible order until one works, and n tasks can be put in n! orders. The depth-first search follows each task and each dependency once, so it takes O(V + E) time on average, for V tasks and E dependencies.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **several people can work at the same time. How would you find what they can do together?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(V + E) on average, for V tasks and E dependencies between them. Each task is placed once, and each dependency is followed once.
- **Space:** O(V) for the maps, the result and the call stack. In a long chain of tasks, the call stack can hold V calls.
- **The follow-up:** Place the tasks in rounds. The first round has all the tasks that wait for nothing, because they can be done at the same time. Take them out of the list, and the tasks that now wait for nothing are the next round. If a round is empty and there are still tasks left, they form a cycle. This is a form of **Kahn's algorithm**, another way to do a topological sort.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
