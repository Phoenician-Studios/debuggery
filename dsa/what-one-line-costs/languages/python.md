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

`len` never counts. Every collection keeps its size.

`x in range(...)` is O(1) for whole numbers. Python works out the answer from the start, the stop and the step.

```python
print(999_999_999_998 in range(0, 10**12, 2))

invited = ["ana", "bo", "cy", "di"]
arrived = ["cy", "eve", "ana"]
known = set(invited)
print([name for name in arrived if name in known])
```

```output
True
['cy', 'ana']
```

The second part is the textbook case. With `if name in invited` it's O(n × m), and with a set it's O(n + m). Build the set before the list comprehension. `if name in set(invited)` makes a new one for every name.

`+=` on text is sometimes fast, because CPython can extend the text in place when nothing else refers to it. Don't rely on it. Use `"".join(pieces)`.
