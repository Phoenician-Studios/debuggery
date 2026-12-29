In Python, `heapq` turns an ordinary list into a heap. There's no class for it: you keep a list, and change it only through the functions of the module.

```python
import heapq

jobs = [(3, "backup"), (1, "page the doctor"), (2, "send receipt")]
heapq.heapify(jobs)
heapq.heappush(jobs, (1, "fire alarm"))
while jobs:
    priority, name = heapq.heappop(jobs)
    print(f"Priority {priority}: {name}")
```

```output
Priority 1: fire alarm
Priority 1: page the doctor
Priority 2: send receipt
Priority 3: backup
```

Tuples are compared from left to right, so when two priorities are equal, the names decide. If the second part can't be compared, as with two dictionaries, a tie raises a `TypeError`. Put a counter in between. It's never equal, and it also keeps ties in the order in which they arrived:

```python
import heapq
from itertools import count

order = count()
tickets = []
for priority, ticket in [(2, {"id": "a"}), (1, {"id": "b"}), (2, {"id": "c"})]:
    heapq.heappush(tickets, (priority, next(order), ticket))
print("Order:", [heapq.heappop(tickets)[2]["id"] for _ in range(3)])
```

```output
Order: ['b', 'a', 'c']
```

For the k largest items, `nlargest` does everything in one call. For a max-heap, Python 3.14 added `heapify_max`, `heappush_max` and `heappop_max`. Older code stores the numbers negated in a min-heap instead.

```python
import heapq

scores = [5, 12, 7, 3, 20, 9]
print("Three largest:", heapq.nlargest(3, scores))

heapq.heapify_max(scores)
print("Largest:", heapq.heappop_max(scores))
print("Next largest:", heapq.heappop_max(scores))
```

```output
Three largest: [20, 12, 9]
Largest: 20
Next largest: 12
```
