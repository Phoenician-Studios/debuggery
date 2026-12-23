In Python, `heapq` turns an ordinary list into a heap. There's no heap class. You keep a list and only change it through the module's functions.

```python
import heapq

jobs = [(3, "backup"), (1, "page the doctor"), (2, "send receipt")]
heapq.heapify(jobs)
heapq.heappush(jobs, (1, "fire alarm"))
while jobs:
    print(*heapq.heappop(jobs))
```

```output
1 fire alarm
1 page the doctor
2 send receipt
3 backup
```

Tuples compare from left to right, so a tie on the priority is settled by the name. If the second part can't be compared, like two dictionaries, a tie raises `TypeError`. Put a counter in between, which also keeps ties in the order they came.

```python
import heapq
from itertools import count

order = count()
tickets = []
for priority, ticket in [(2, {"id": "a"}), (1, {"id": "b"}), (2, {"id": "c"})]:
    heapq.heappush(tickets, (priority, next(order), ticket))
print([heapq.heappop(tickets)[2]["id"] for _ in range(3)])
```

```output
['b', 'a', 'c']
```

For a max-heap, older code pushes negative numbers. Since Python 3.14 there are functions for it: `heapify_max`, `heappush_max` and `heappop_max`. For the k largest, `nlargest` does it in one call.

```python
import heapq

scores = [5, 12, 7, 3, 20, 9]
print(heapq.nlargest(3, scores))

heapq.heapify_max(scores)
print(heapq.heappop_max(scores), heapq.heappop_max(scores))
```

```output
[20, 12, 9]
20 12
```
