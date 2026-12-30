With `heapq`, Dijkstra's algorithm is short. Put the distance first in the tuple, because the heap compares that first. You can't change an entry that's already in the heap. So add the place again, and skip the old entry when it comes out:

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
        total = distance + length
        if total < best.get(other, inf):
            best[other] = total
            heapq.heappush(waiting, (total, other))
print("Distances from a:", best)
```

```output
Skipped b at 4
Distances from a: {'a': 0, 'b': 3, 'c': 1}
```

`b` was added twice, first with the direct road of length 4, and then with the way through `c`. The shorter one came out first, so the other is skipped.

`math.inf` is larger than every number, and it stays `inf` when you add something to it.

When two distances are equal, the heap compares the places next. That works for strings. If your places are objects that can't be compared, put a counter between the distance and the place.
