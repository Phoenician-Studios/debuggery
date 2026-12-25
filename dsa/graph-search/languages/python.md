Use `collections.deque` for the queue. `list.pop(0)` works too, but it moves every other item each time.

On a grid, a tuple `(row, column)` is a good position, because you can put it in a set. Check that each position is on the grid. `grid[-1]` isn't an error in Python. It's the last row, so without the check, your search would continue on the other side of the grid:

```python
grid = ["..#", "...", "#.."]


def neighbors(row, column):
    for r, c in ((row - 1, column), (row + 1, column), (row, column - 1), (row, column + 1)):
        if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c] == ".":
            yield r, c


print("Next to (0, 1):", list(neighbors(0, 1)))
print("Row -1:", grid[-1])
```

```output
Next to (0, 1): [(1, 1), (0, 0)]
Row -1: #..
```

Python stops at about 1,000 nested calls, so a recursive search can already fail on a grid of 40 by 40 squares, if it has one long corridor. `sys.setrecursionlimit` moves that limit. With a list as the stack, there is none:

```python
links = {"a": ["b", "c"], "b": ["d"], "c": [], "d": []}

seen = set()
stack = ["a"]
order = []
while stack:
    node = stack.pop()
    if node in seen:
        continue
    seen.add(node)
    order.append(node)
    stack.extend(reversed(links[node]))
print("Visited:", order)
```

```output
Visited: ['a', 'b', 'd', 'c']
```

`reversed` keeps the order of the recursive version. Leave it out if the order doesn't matter.
