With `heapq`, Dijkstra is short. Put the distance first in the tuple, because that's what the heap compares. You can't change an entry that's already in it, so add the place again and skip the old entry when it comes out.

```python
import heapq
from math import inf

roads = {"a": {"b": 4, "c": 1}, "b": {}, "c": {"b": 2}}

best = {"a": 0}
waiting = [(0, "a")]
while waiting:
    distance, place = heapq.heappop(waiting)
    if distance > best[place]:
        print(f"Skipped {place} at {distance}")
        continue
    for other, length in roads[place].items():
        longer = distance + length
        if longer < best.get(other, inf):
            best[other] = longer
            heapq.heappush(waiting, (longer, other))
print(best)
```

```output
Skipped b at 4
{'a': 0, 'b': 3, 'c': 1}
```

`math.inf` is larger than every number, and adding to it gives `inf` again.

When two distances are equal, the tuple compares the places next. That's fine for text. If your places are objects that can't be compared, put a counter between the two.
