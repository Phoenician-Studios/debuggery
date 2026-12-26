## folders

```python
from dataclasses import dataclass


@dataclass
class Folder:
    name: str
    size_mb: int
    folders: list[Folder]


def total_size(folder: Folder) -> int:
    total = folder.size_mb
    for inner in folder.folders:
        total += total_size(inner)
    return total


demos = Folder("Demos", 5, [])
studio = Folder("Studio", 30, [demos])
live = Folder("Live", 200, [])
music = Folder("Music", 10, [live, studio])

print(total_size(music))
```

```output
245
```

## endless

```python
def count_down(start: int) -> int:
    return count_down(start - 1)


try:
    count_down(3)
except RecursionError as error:
    print("RecursionError:", error)
```

```output
RecursionError: maximum recursion depth exceeded
```

Python doesn't wait until the stack is full. It raises a `RecursionError` at a limit of its own, which is 1,000 nested calls by default. `sys.setrecursionlimit` raises that limit, but a loop is the better answer for data that can be deeper than that.
