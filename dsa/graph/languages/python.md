Python has no general graph type. A dictionary of lists does the job, and `defaultdict` makes the list the first time a node turns up.

```python
from collections import defaultdict

follows = [("ana", "bo"), ("ana", "cy"), ("cy", "ana")]

graph = defaultdict(list)
for person, other in follows:
    graph[person].append(other)

print(graph["ana"])
print(len(graph), graph["bo"], len(graph))
```

```output
['bo', 'cy']
2 [] 3
```

Look at the last line. Reading `graph["bo"]` added `bo`. If you do that while looping over the graph, you get "dictionary changed size during iteration". Use `graph.get(node, [])` once it's built.

A search needs a queue and a set of what it has seen. Mark a node when you add it to the queue. If you wait until you take it out, it can be added many times.

```python
from collections import deque

graph = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": ["a"]}

seen = {"a"}
to_visit = deque(["a"])
while to_visit:
    node = to_visit.popleft()
    print(node, end=" ")
    for other in graph[node]:
        if other not in seen:
            seen.add(other)
            to_visit.append(other)
print()
```

```output
a b c d
```

For "what has to happen first", the standard library has `graphlib`. Putting nodes in an order where everything comes after what it depends on is called a **topological sort**. You give it what each task waits for, and it gives you an order that works. If tasks wait for each other in a circle, it raises `CycleError`.

```python
from graphlib import TopologicalSorter

waits_for = {"deploy": {"test"}, "test": {"build"}, "build": {"install"}}
print(list(TopologicalSorter(waits_for).static_order()))
```

```output
['install', 'build', 'test', 'deploy']
```
