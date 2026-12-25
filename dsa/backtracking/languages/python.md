In Python, `itertools` has functions for the common cases: `combinations`, `permutations` and `product`. Use them when you need every result and can't give up early. This example answers the same question as the builds:

```python
from itertools import combinations

prices = {"bread": 3, "cheese": 5, "jam": 4, "milk": 2, "tea": 6}
tried = 0
for size in range(1, len(prices) + 1):
    for names in combinations(prices, size):
        tried += 1
        if sum(prices[name] for name in names) == 9:
            print("Costs 9:", ", ".join(names))
print("Combinations tried:", tried)
```

```output
Costs 9: bread, tea
Costs 9: cheese, jam
Costs 9: bread, jam, milk
Combinations tried: 31
```

It tries all 31 combinations, even the ones where two items already cost too much. A search of your own can leave those out.

When you write one, the most common bug is to save the list without copying it. This function finds all pairs of three letters, first without a copy and then with one:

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


print("Without a copy:", pairs(copy=False))
print("With a copy:", pairs(copy=True))
```

```output
Without a copy: [[], [], []]
With a copy: [['a', 'b'], ['a', 'c'], ['b', 'c']]
```

Without the copy, all three answers are the same list, and by the time you print it, every letter has been removed again.

If you may not need every answer, write the search as a generator with `yield` and `yield from`. It only runs until the caller stops asking.
