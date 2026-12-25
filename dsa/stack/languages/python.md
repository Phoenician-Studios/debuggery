In Python, a stack is a `list`. `append` pushes, `pop` pops, and `undo[-1]` is the top:

```python
undo = []
undo.append("write title")
undo.append("add photo")

print("Top:", undo[-1])
print("Popped:", undo.pop())
print("Popped:", undo.pop())

if not undo:
    print("Nothing to undo")
```

```output
Top: add photo
Popped: add photo
Popped: write title
Nothing to undo
```

`pop` on an empty list raises an `IndexError`. An empty list counts as false, so you can check with `if undo:` first.

Python stops recursion at 1,000 calls by default and raises a `RecursionError`. A long linked list or a deep tree in an interview question is enough to get there. You can raise the limit with `sys.setrecursionlimit`, but a list of your own doesn't need one. This function adds up a list that's nested 100,000 levels deep:

```python
def total(nested):
    waiting, result = [nested], 0
    while waiting:
        item = waiting.pop()
        if isinstance(item, list):
            waiting.extend(item)
        else:
            result += item
    return result


deep = [1]
for _ in range(100_000):
    deep = [1, deep]
print("Total:", total(deep))
```

```output
Total: 100001
```

`queue.LifoQueue` is a stack as well. It's made for handing work from one thread to another, and its locks make it slower than a list.
