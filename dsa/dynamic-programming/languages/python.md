In Python, `functools.cache` stores the answers for you. It remembers the result for each set of arguments, so the function looks like the plain recursion.

This example finds the length of the **longest common subsequence** of two words: the longest series of letters that appear in both, in the same order. The letters don't have to be next to each other:

```python
from functools import cache


def longest_shared(a, b):
    @cache
    def longest(i, j):
        if i == len(a) or j == len(b):
            return 0
        if a[i] == b[j]:
            return longest(i + 1, j + 1) + 1
        return max(longest(i + 1, j), longest(i, j + 1))

    return longest(0, 0)


print("Letters shared by planets and plates:", longest_shared("planets", "plates"))
```

```output
Letters shared by planets and plates: 5
```

The arguments have to be hashable, as the keys of a dictionary are, so pass a tuple and not a list. Keep the cached function inside another one, as the example does, and its answers go away when the outer function returns. The cache of a function at the top of a file keeps them until the program ends.

Python stops at about 1,000 nested calls, so working from the top down fails with a `RecursionError` for an input of 5,000. A table doesn't have that problem.

For a table with rows, don't multiply the outer list, because that repeats the same row. A change in one row then shows up in all of them. A list comprehension creates a new row each time:

```python
shared = [[0, 0]] * 2
shared[0][0] = 9
print("Multiplied:", shared)

separate = [[0, 0] for _ in range(2)]
separate[0][0] = 9
print("Comprehension:", separate)
```

```output
Multiplied: [[9, 0], [9, 0]]
Comprehension: [[9, 0], [0, 0]]
```
