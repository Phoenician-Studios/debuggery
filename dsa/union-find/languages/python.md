Python's standard library has no union-find. For items with names, use a dictionary, and let an item that's missing be its own leader.

```python
parents = {}


def find(item):
    leader = item
    while leader in parents:
        leader = parents[leader]
    if leader != item:
        parents[item] = leader
    return leader


def union(a, b):
    old, new = find(a), find(b)
    if old != new:
        parents[old] = new


union("kitchen lamp", "hall lamp")
union("hall lamp", "porch lamp")
print(find("kitchen lamp") == find("porch lamp"))
print(find("kitchen lamp") == find("radio"))
```

```output
True
False
```

This one has path compression and no union by size, so it's a little slower in theory. For an interview that's a fair trade, as long as you mention it.

You'll often see `find` written with recursion. Python stops at about 1,000 nested calls, so a long chain raises `RecursionError`. Use a loop.

When you already have all the pairs, you may not need union-find at all. Merging sets is easier to read, though it's slower on long lists.

```python
pairs = [("ana", "bo"), ("cy", "di"), ("bo", "eve")]

groups = []
for pair in pairs:
    touching = [group for group in groups if group & set(pair)]
    groups = [group for group in groups if group not in touching]
    groups.append(set(pair).union(*touching))

print([sorted(group) for group in groups])
```

```output
[['cy', 'di'], ['ana', 'bo', 'eve']]
```
