In Python, use `collections.deque`. `append` adds at the back, `popleft` takes from the front, and both are O(1). A list can do the same with `pop(0)`, but that moves everything that's left.

```python
from collections import deque

jobs = deque(["print", "scan"])
jobs.append("copy")
print("Took:", jobs.popleft())
print("Next:", jobs[0])

last_three = deque(maxlen=3)
for reading in [18, 19, 21, 24]:
    last_three.append(reading)
print(last_three)
```

```output
Took: print
Next: scan
deque([19, 21, 24], maxlen=3)
```

With a `maxlen`, a full deque drops an item from the other end for each one that you add, so it always holds the last few. Taking from an empty deque raises an `IndexError`.

The standard library has two more queues, and both are for passing work along: `queue.Queue` between threads, and `asyncio.Queue` between coroutines. Give them a `maxsize`, and `put` waits while the queue is full.
