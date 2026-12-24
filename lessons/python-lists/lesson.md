> A **list** is Python's everyday array: an ordered collection that grows and shrinks, and can hold values of any type. A **tuple** is the same kind of sequence, but it can't change after you create it.

```python
trees = ["oak", "ash"]
trees.append("elm")
trees.insert(1, "birch")

print(trees)
print(trees[0], trees[-1], len(trees))

trees.remove("ash")
last = trees.pop()
print(trees, last)
```

```output
['oak', 'birch', 'ash', 'elm']
oak elm 4
['oak', 'birch'] elm
```

Positions start at 0, and `-1` is the last item. `append` adds one at the end, and `insert` adds one at a position. Reading past the end raises an `IndexError`. A slice past the end doesn't, and gives you what there is.

## Slices and comprehensions

A slice makes a new list from part of an old one. A **list comprehension** makes a new list by doing something with every item, and can leave some out.

```python
degrees = [18, 21, 19, 25]
print(degrees[1:3])
print(degrees[::-1])

warm = [d for d in degrees if d > 20]
fahrenheit = [d * 9 / 5 + 32 for d in degrees]
print(warm)
print(fahrenheit)
```

```output
[21, 19]
[25, 19, 21, 18]
[21, 25]
[64.4, 69.8, 66.2, 77.0]
```

## Two names, one list

`=` never copies a list. It gives the same list a second name.

```python
monday = ["Ana", "Bo"]
tuesday = monday
tuesday.append("Cy")
print(monday)

wednesday = monday.copy()
wednesday.append("Di")
print(monday)
```

```output
['Ana', 'Bo', 'Cy']
['Ana', 'Bo', 'Cy']
```

`copy()` is shallow: the new list has the same items in it. If those are lists themselves, both copies still share them, and `copy.deepcopy` copies everything. The same mistake appears when you build a grid.

```python
wrong = [[0] * 3] * 2
wrong[0][0] = 9
print(wrong)

right = [[0] * 3 for _ in range(2)]
right[0][0] = 9
print(right)
```

```output
[[9, 0, 0], [9, 0, 0]]
[[9, 0, 0], [0, 0, 0]]
```

`* 2` repeated a reference to one row. The comprehension makes a new row each time.

## Comparing

`==` compares two lists item by item. `is` asks whether it's the same list.

```python
first = [1, 2]
second = [1, 2]
print(first == second, first is second)
```

```output
True False
```

This differs from Java and JavaScript, where comparing two arrays with `==` or `===` only tells you whether they're the same one.

## Tuples

```python
point = (3, 4)
x, y = point
print(x + y)

visits = {(3, 4): "park"}
print(visits[point])

try:
    point[0] = 5
except TypeError as error:
    print(error)
```

```output
7
park
'tuple' object does not support item assignment
```

The `try` is only here to show the message. In real code, a `TypeError` like this one means there's a bug to fix.

Taking a tuple apart into names is called unpacking. Use a tuple for a few values that belong together, or when you need a key for a dictionary, because a key has to be hashable and a list isn't. A list inside a tuple can still change, and then the tuple isn't hashable either. A tuple with one item needs a comma: `(3,)`.

## What it costs

`append`, `pop()` and reading by position are fast, however long the list is. `insert(0, …)`, `pop(0)` and `in` get slower as it grows, because Python moves or looks at the items one by one. For a queue use `collections.deque`, and for many `in` checks use a `set`.

[Arrays in Python](/#/dsa/dynamic-array/python) shows how a list grows. Python also has an `array` module and NumPy, for large amounts of numbers of one type.

## Explain it

Answer out loud before you open the points: **what's the difference between a list and a tuple?**

<details>
<summary>What a good answer covers</summary>

- Both are ordered sequences that can hold any type.
- A list can change. A tuple can't after it's created.
- A tuple can be a key in a dictionary if everything in it is hashable. A list can't.
- Use a list for a collection that grows, and a tuple for a few values that belong together.
- A list inside a tuple can still change.

</details>
