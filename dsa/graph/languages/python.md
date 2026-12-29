Python has no general type for graphs. A dictionary of lists does the job, and a `defaultdict` creates the list when a node comes up for the first time. In this example, each pair says who follows whom:

```python
from collections import defaultdict

follows = [("ana", "bo"), ("ana", "cy"), ("cy", "ana")]

graph = defaultdict(list)
for person, other in follows:
    graph[person].append(other)

print("Ana follows:", graph["ana"])
print("People in the graph:", len(graph))
print("Bo follows:", graph["bo"])
print("People in the graph:", len(graph))
```

```output
Ana follows: ['bo', 'cy']
People in the graph: 2
Bo follows: []
People in the graph: 3
```

Reading `graph["bo"]` added `bo` to the graph. If that happens during a loop over the graph, Python raises a `RuntimeError` that says "dictionary changed size during iteration". Once the graph is built, read it with `graph.get(node, [])`.

A search needs a queue and a set of the nodes that it has seen. Mark a node as seen when you add it to the queue. If you only mark it when you take it out, it can be in the queue several times:

```python
from collections import deque

graph = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": ["a"]}

seen = {"a"}
to_visit = deque(["a"])
order = []
while to_visit:
    node = to_visit.popleft()
    order.append(node)
    for other in graph[node]:
        if other not in seen:
            seen.add(other)
            to_visit.append(other)
print("Reached from a:", order)
```

```output
Reached from a: ['a', 'b', 'c', 'd']
```

For "what has to happen first?", the standard library has `graphlib`, which does a topological sort. You say what each task waits for, and get an order that works. If tasks wait for each other in a cycle, it raises a `CycleError`.

```python
from graphlib import TopologicalSorter

waits_for = {"deploy": {"test"}, "test": {"build"}, "build": {"install"}}
print(list(TopologicalSorter(waits_for).static_order()))
```

```output
['install', 'build', 'test', 'deploy']
```
