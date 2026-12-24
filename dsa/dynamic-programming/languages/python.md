`functools.cache` is the notebook, in one line. It remembers the result for each set of arguments, so the function reads like the plain recursion. This one finds the length of the **longest common subsequence** of two words.

```python
from functools import cache


def longest_shared(a, b):
    """The most letters both words share in the same order, side by side or not."""

    @cache
    def longest(i, j):
        if i == len(a) or j == len(b):
            return 0
        if a[i] == b[j]:
            return longest(i + 1, j + 1) + 1
        return max(longest(i + 1, j), longest(i, j + 1))

    return longest(0, 0)


print(longest_shared("planets", "plates"))
```

```output
5
```

Arguments have to work as dictionary keys, so pass a tuple and not a list. Keep the cached function inside another one, as here. A cache at the top of a file never lets go of anything.

Python stops at about 1,000 nested calls, so a top-down answer for 5,000 fails with `RecursionError`. A table doesn't have that problem.

For a table with rows, don't multiply the outer list. That repeats the same row.

```python
shared = [[0, 0]] * 2
shared[0][0] = 9
print(shared)

separate = [[0, 0] for _ in range(2)]
separate[0][0] = 9
print(separate)
```

```output
[[9, 0], [9, 0]]
[[9, 0], [0, 0]]
```
