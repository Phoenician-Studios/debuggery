Going deeper than about 1,000 calls raises `RecursionError`. Python sets that limit itself, well before memory runs out.

```python
def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)


print(depth(500))
try:
    print(depth(100_000))
except RecursionError as error:
    print(type(error).__name__)
```

```output
500
RecursionError
```

Square brackets build a whole list. Round brackets make a generator, which hands over one item at a time. For a sum you only need the second.

```python
import sys

squares = [n * n for n in range(100_000)]
one_at_a_time = (n * n for n in range(100_000))
print(sys.getsizeof(squares) > 1000 * sys.getsizeof(one_at_a_time))
print(sum(one_at_a_time))
print(sum(one_at_a_time))
```

```output
True
333328333350000
0
```

The last line is the catch. A generator can only be used once, and after that it's empty.
