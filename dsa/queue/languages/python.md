In Python this is `collections.deque`. `append` adds at the back, `popleft` takes from the front, and both are O(1). A list can do the same with `pop(0)`, but that moves everything that's left.

```python
from collections import deque

jobs = deque(["print", "scan"])
jobs.append("copy")
print(jobs.popleft(), "then", jobs[0])

last_three = deque(maxlen=3)
for reading in [18, 19, 21, 24]:
    last_three.append(reading)
print(last_three)
```

```output
print then scan
deque([19, 21, 24], maxlen=3)
```

With `maxlen` it drops items from the other end once it's full, which gives you "the last few" for free. Taking from an empty deque raises `IndexError`.

There are two other queues in the standard library, and both are for passing work along. `queue.Queue` is for threads and `asyncio.Queue` is for coroutines. Give them a `maxsize`, and whoever is adding has to wait when they're full.
