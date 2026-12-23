`sorted` returns a new list, and `list.sort` changes the list and returns `None`. So `items = items.sort()` loses your list. Both are stable. They use a form of merge sort that takes advantage of parts that are already in order.

You give a `key`, a function that says what to sort by, and it's called once for each item. For a second rule on ties, return a tuple.

```python
people = [("Emma", "Oslo", 31), ("Zoe", "Lima", 24), ("Ali", "Oslo", 40)]
print([name for name, _, _ in sorted(people, key=lambda person: (person[1], person[0]))])
print([name for name, _, _ in sorted(people, key=lambda person: (person[1], -person[2]))])
```

```output
['Zoe', 'Ali', 'Emma']
['Zoe', 'Ali', 'Emma']
```

The second one puts the oldest first in each city, by making the number negative. You can't do that with text. Sort twice instead, by the last rule first. It works because the sort is stable, and `reverse=True` keeps ties in their order too.

```python
people = [("Emma", "Oslo"), ("Zoe", "Lima"), ("Ali", "Oslo")]
people.sort(key=lambda person: person[0])
people.sort(key=lambda person: person[1], reverse=True)
print(people)
```

```output
[('Ali', 'Oslo'), ('Emma', 'Oslo'), ('Zoe', 'Lima')]
```

Mixing types that can't be compared, like `None` and a number, raises `TypeError`. Use a key that handles the gaps, such as `(value is None, value or 0)`.
