Python has no class for a linked list. The closest is `collections.deque`, which is a doubly linked list of blocks inside, with many items in each block. Adding and removing is O(1) at both ends and O(n) in the middle, and you can't hold on to a node.

```python
from collections import deque

stops = deque(["Park", "Museum"])
stops.appendleft("Station")
stops.append("Harbor")
print(stops)

stops.rotate(1)
print(stops)
```

```output
deque(['Station', 'Park', 'Museum', 'Harbor'])
deque(['Harbor', 'Station', 'Park', 'Museum'])
```

For a cache that has to move its entries around, `OrderedDict` keeps a linked list next to its hash table, so `move_to_end` is O(1):

```python
from collections import OrderedDict

recent = OrderedDict(notes=1, photos=2, mail=3)
recent.move_to_end("notes")
oldest, _ = recent.popitem(last=False)
print("Removed:", oldest)
print("Left:", list(recent))
```

```output
Removed: photos
Left: ['mail', 'notes']
```

If you only want to keep the results of a function, `functools.lru_cache` already does this.

When you write your own nodes with `@dataclass`, pass `eq=False`. Otherwise `==` compares two nodes by comparing everything that comes after them as well, with a nested call for each. A long list, or one that loops back on itself, then raises a `RecursionError`.
