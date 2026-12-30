| Operation                                           | Cost                  |
| --------------------------------------------------- | --------------------- |
| `items[i]`, `len(items)`, `items[-1]`               | O(1)                  |
| `append`, `pop()`                                   | O(1), amortized       |
| `pop(0)`, `insert(0, x)`, `del items[0]`            | O(n)                  |
| `x in items`, `index`, `count`, `min`, `max`, `sum` | O(n)                  |
| `items[a:b]`, `items + others`                      | O(size of the result) |
| `sorted`, `sort`                                    | O(n log n)            |
| `dict` and `set`: read, add, `in`                   | O(1) on average       |
| `deque`: both ends                                  | O(1)                  |
| `deque`: `d[i]` in the middle                       | O(n)                  |
| `heapq`: `heappush`, `heappop`                      | O(log n)              |

`len` never counts the items, because the built-in collections store their size. `x in range(...)` is O(1) for an `int`, because Python calculates the answer from the start, the stop and the step.

The most common improvement is to replace a list that you search with a set. This example finds the names that two lists share. With `if name in invited`, it would take O(n × m), and with a set it takes O(n + m):

```python
print("In the range:", 999_999_999_998 in range(0, 10**12, 2))

invited = ["ana", "bo", "cy", "di"]
arrived = ["cy", "eve", "ana"]
known = set(invited)
print("Invited and arrived:", [name for name in arrived if name in known])
```

```output
In the range: True
Invited and arrived: ['cy', 'ana']
```

Create the set before the list comprehension. `if name in set(invited)` would create a new one for every name.

`+=` on a string is sometimes fast, because CPython can extend the string in place when nothing else refers to it. Don't rely on that, and use `"".join(pieces)`.
