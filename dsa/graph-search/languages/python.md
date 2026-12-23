Use `collections.deque` for the queue. `list.pop(0)` works too, but it moves every other item each time.

On a grid, a tuple `(row, column)` makes a good position and goes straight into a set. Check that the position is on the grid. Python won't complain about `grid[-1]`. It reads the last row, and your search wraps around the edge.

```python
grid = ["..#", "...", "#.."]


def neighbours(row, column):
    for r, c in ((row - 1, column), (row + 1, column), (row, column - 1), (row, column + 1)):
        if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c] == ".":
            yield r, c


print(list(neighbours(0, 1)))
print(grid[-1])
```

```output
[(1, 1), (0, 0)]
#..
```

Python stops at about 1,000 nested calls, so a recursive search fails on a long corridor of a grid that's only 40 by 40. `sys.setrecursionlimit` moves the limit. A list as a stack removes the problem.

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
print(order)
```

```output
['a', 'b', 'd', 'c']
```

`reversed` keeps the same order as the recursive version. Leave it out if the order doesn't matter.
