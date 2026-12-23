In Python a stack is a `list`. `append` pushes, `pop` pops, and `stack[-1]` is the top.

```python
undo = []
undo.append("write title")
undo.append("add photo")

print(undo[-1])
print(undo.pop(), "/", undo.pop())

if not undo:
    print("Nothing to undo")
```

```output
add photo
add photo / write title
Nothing to undo
```

Popping an empty list raises `IndexError`, so test `if stack:` first. An empty list counts as false.

Python stops recursion at 1,000 calls by default and raises `RecursionError`. That's low enough to hit in an interview question about a long linked list or a deep tree. You can raise the limit with `sys.setrecursionlimit`, but a list of your own is the sturdier fix.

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
print(total(deep))
```

```output
100001
```

`queue.LifoQueue` is also a stack. It's for handing work between threads, and its locks make it slower than a list.
