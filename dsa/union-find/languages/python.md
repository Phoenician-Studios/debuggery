The standard library of Python has no union-find. When the items have names, use a dictionary, where an item that's missing is its own leader. This example groups lamps that are connected to each other:

```python
parents = {}


def find(item):
    while item in parents:
        parent = parents[item]
        parents[item] = parents.get(parent, parent)
        item = parents[item]
    return item


def union(a, b):
    old, new = find(a), find(b)
    if old != new:
        parents[old] = new


union("kitchen lamp", "hall lamp")
union("hall lamp", "porch lamp")
print("Kitchen and porch:", find("kitchen lamp") == find("porch lamp"))
print("Kitchen and garden:", find("kitchen lamp") == find("garden lamp"))
```

```output
Kitchen and porch: True
Kitchen and garden: False
```

This version shortens its paths, but it doesn't attach the smaller group to the larger one. An operation then costs O(log n) amortized instead of almost O(1). In an interview, that's fine if you say so.

You'll often see `find` written with recursion. Python stops at about 1,000 nested calls, so a long path raises a `RecursionError`. A loop doesn't have that problem.

If you already have all the pairs, you may not need union-find at all. Merging sets is easier to read, although it's slower for long lists:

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
