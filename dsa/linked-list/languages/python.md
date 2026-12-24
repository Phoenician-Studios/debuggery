Python has no linked list class. `collections.deque` is the closest: inside, it's a doubly linked list of blocks, with many items in each block. Both ends are O(1). Reading from the middle is O(n), and you can't hold on to a node.

```python
from collections import deque

stops = deque(["Park", "Museum"])
stops.appendleft("Station")
stops.append("Harbor")
stops.rotate(1)
print(stops)
```

```output
deque(['Harbor', 'Station', 'Park', 'Museum'])
```

For a cache that has to move entries around, `OrderedDict` keeps a linked list next to its hash table. `move_to_end` is O(1).

```python
from collections import OrderedDict

recent = OrderedDict(notes=1, photos=2, mail=3)
recent.move_to_end("notes")
oldest, _ = recent.popitem(last=False)
print(oldest, list(recent))
```

```output
photos ['mail', 'notes']
```

If all you need is to cache a function's results, `functools.lru_cache` already does this.

When you write your own nodes with `@dataclass`, pass `eq=False`. Otherwise `==` compares two nodes by comparing everything after them, one nested call for each. A long list, or one that loops back on itself, then raises `RecursionError`.
