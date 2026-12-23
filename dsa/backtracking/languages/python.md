Python has the common cases ready in `itertools`: `combinations`, `permutations` and `product`. Use them when you need every result and have no way to give up early.

```python
from itertools import combinations, product

prices = {"bread": 3, "cheese": 5, "jam": 4, "milk": 2, "tea": 6}
for size in range(1, len(prices) + 1):
    for names in combinations(prices, size):
        if sum(prices[name] for name in names) == 9:
            print(*names)

print(len(list(product("abc", repeat=4))))
```

```output
bread tea
cheese jam
bread jam milk
81
```

That goes through all 31 combinations, even the ones that are already too expensive after two items. Your own backtracking skips those.

The bug to watch for is saving the list without copying it. Every answer is then the same list, and it's empty by the time you print it.

```python
def pairs(copy):
    answers, chosen = [], []

    def choose(start):
        if len(chosen) == 2:
            answers.append(chosen.copy() if copy else chosen)
            return
        for i in range(start, 3):
            chosen.append("abc"[i])
            choose(i + 1)
            chosen.pop()

    choose(0)
    return answers


print(pairs(copy=False))
print(pairs(copy=True))
```

```output
[[], [], []]
[['a', 'b'], ['a', 'c'], ['b', 'c']]
```

A generator with `yield` and `yield from` lets the caller stop after the first answer.
