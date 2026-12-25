> A **generator** is a function that uses `yield` to return values one at a time. Calling it doesn't run its code. It returns an iterator, and each time you ask that for a value, the function runs to its next `yield` and pauses there.

You use generators to work through data without having all of it in memory: a log file of 20 gigabytes, the pages of an API, or a stream that never ends. The price is that the code no longer runs when you call it. That changes when errors appear, and how often you can use the result.

This one numbers the lines of a shopping list. The prints show when its code runs:

```python
def numbered(lines):
    print("(started)")
    for number, line in enumerate(lines, start=1):
        yield f"{number}. {line}"


rows = numbered(["soup", "bread"])
print("Nothing has run yet")
print(next(rows))
print(next(rows))
print(next(rows, "no more"))
```

```output
Nothing has run yet
(started)
1. soup
2. bread
no more
```

`next` asks for one value. The second argument in the last line is what you get when there are none left. Between two calls, the generator keeps its local variables, so it knows where it was. Creating values only when somebody asks for them is called **lazy evaluation**. You'll rarely call `next` yourself, because a `for` loop does it for you.

The word is used for two things. `numbered` is the **generator function**, and `rows` is the **generator iterator** that it returned. Each call returns a new one.

## Iterables and iterators

- An **iterable** is anything that you can loop over, such as a list, a string or a dictionary.
- An **iterator** goes through an iterable once. It returns the next value when you call `next`, remembers where it is, and raises `StopIteration` at the end.

A `for` loop asks the iterable for an iterator with `iter`, and then calls `next` until the end. A list gives out a new iterator each time, so you can loop over it as often as you like. A generator is an iterator itself, so it works only **once**:

```python
squares = (n * n for n in range(4))
print("First sum:", sum(squares))
print("Second sum:", sum(squares))
```

```output
First sum: 14
Second sum: 0
```

The first `sum` used up all the values, and the second found none. Python raises no error, so the mistake shows up as a 0 or an empty page. If you need the values twice, store them in a list.

Parentheses around a comprehension make it a **generator expression**. With square brackets it would be a list, and both sums would be 14.

## What it saves

A list has all its values in memory at the same time, and a generator has one. This compares the two for a million numbers:

```python
from sys import getsizeof

numbers = [n for n in range(1_000_000)]
one_by_one = (n for n in range(1_000_000))

print("List: more than", getsizeof(numbers) // 1_000_000, "million bytes")
print("Generator: less than 1,000 bytes:", getsizeof(one_by_one) < 1_000)
print(sum(one_by_one) == sum(numbers))
```

```output
List: more than 8 million bytes
Generator: less than 1,000 bytes: True
True
```

Files work the same way: `for line in file` reads one line at a time, however large the file is. You can also connect generators, so that one filters the lines that another one reads.

A generator doesn't even need an end, as long as whoever uses it stops asking. A shop gives each order the next number:

```python
from itertools import islice


def order_numbers(prefix):
    number = 1
    while True:
        yield f"{prefix}-{number}"
        number += 1


print(list(islice(order_numbers("web"), 3)))
```

```output
['web-1', 'web-2', 'web-3']
```

`islice` takes the first three values and then stops. What you give up is that a generator has no length, and that you can't get its tenth value without going through the nine before it.

## Errors come late

The code in a generator doesn't run when you call it, and that includes the checks at the top. This one should refuse a page size of 0:

```python
def pages(items, size):
    if size < 1:
        raise ValueError("The size has to be at least 1")
    for start in range(0, len(items), size):
        yield items[start : start + size]


result = pages(["a", "b", "c"], 0)
print("No error so far")

try:
    next(result)
except ValueError as error:
    print("Error:", error)
```

```output
No error so far
Error: The size has to be at least 1
```

The error appears where somebody uses the values, which can be far away from the call with the wrong size. An ordinary function that returns a generator doesn't have this problem, because its own code runs at the call:

```python
def pages(items, size):
    if size < 1:
        raise ValueError("The size has to be at least 1")
    return (items[start : start + size] for start in range(0, len(items), size))


try:
    result = pages(["a", "b", "c"], 0)
except ValueError as error:
    print("Error at the call:", error)

print(list(pages(["a", "b", "c"], 2)))
```

```output
Error at the call: The size has to be at least 1
[['a', 'b'], ['c']]
```

## A short way to write a context manager

A [context manager](/#/lessons/python-exceptions) sets something up before a block and cleans up after it. With `contextlib.contextmanager`, you can write one as a generator with a single `yield`. What's before the `yield` runs first, then the block, then the rest. A script uses it to report each of its steps:

```python
from contextlib import contextmanager


@contextmanager
def step(name):
    print("Start:", name)
    try:
        yield
    finally:
        print("End:", name)


with step("import"):
    print("Reading the file")
```

```output
Start: import
Reading the file
End: import
```

If the block raises an exception, it appears in the generator at the `yield`. That's why the `finally` is needed. Without it, the last line wouldn't run.

## Explain it

Answer out loud before you open the points: **what does `yield` do, and when would you use a generator instead of a list?**

<details>
<summary>What a good answer covers</summary>

- `yield` returns a value and pauses the function. The next `next()` continues from there, with the same local variables.
- Values are only made when somebody asks for them, which is called lazy evaluation.
- Use one for data that's too large for memory, for values that never end, or when you may stop early.
- Use a list if you need the values more than once, or their number, or one by its position.
- It can only be used once, and its errors appear when it's used, not when it's called.

</details>
