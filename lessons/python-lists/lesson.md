## kinds

In Python it's the **list**, which can grow and shrink and hold values of any type. A **tuple** is similar, but it can't change after it has been created.

## reading

```python
degrees = [18, 21, 19]
degrees[1] = 22
degrees.append(17)

print(degrees)
print(degrees[0], degrees[-1], len(degrees))
```

```output
[18, 22, 19, 17]
18 17 4
```

A negative position counts from the end, so `-1` is the last item. Reading a position that doesn't exist raises an `IndexError`, so a mistake shows up at once.

`insert(1, x)` adds an item at a position. `remove(x)` looks for a value and removes the first match, while `pop()` removes the last item and returns it.

## selecting

```python
degrees = [18, 21, 19, 25]

warm = [d for d in degrees if d > 20]
fahrenheit = [d * 9 / 5 + 32 for d in degrees]
print(warm)
print(fahrenheit)

print(sum(degrees), max(degrees))
print(any(d > 24 for d in degrees), all(d > 24 for d in degrees))
```

```output
[21, 25]
[64.4, 69.8, 66.2, 77.0]
83 25
True False
```

A **list comprehension** builds a new list by going through another one. Read it from the middle: for each `d` in `degrees`, if it's above 20, take `d`. When it no longer fits on one line, write a loop.

`any` asks whether the condition is true for at least one item, and `all` asks whether it's true for all of them.

## part

```python
week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

print(week[0:5])
print(week[5:])
print(week[::-1])
```

```output
['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
['Sat', 'Sun']
['Sun', 'Sat', 'Fri', 'Thu', 'Wed', 'Tue', 'Mon']
```

A **slice** is a new list with a part of the old one. The third number is the step, so `[::-1]` goes backward. A slice never raises an `IndexError`. If the list is too short, you get what there is, which might be an empty list.

## sharing

```python
monday = ["Ana", "Bo"]
tuesday = monday
tuesday.append("Cy")
print("Monday:", monday)

wednesday = monday.copy()
wednesday.append("Di")
print("Monday:", monday)
```

```output
Monday: ['Ana', 'Bo', 'Cy']
Monday: ['Ana', 'Bo', 'Cy']
```

`copy()` creates a new list with the same items, and `copy.deepcopy` copies the items as well.

The same thing happens when you build a grid with `*`:

```python
grid = [[0] * 3] * 2
grid[0][0] = 9
print(grid)

grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 9
print(grid)
```

```output
[[9, 0, 0], [9, 0, 0]]
[[9, 0, 0], [0, 0, 0]]
```

`* 2` put the same row into the first grid twice, so changing one row changed both. The comprehension creates a new row each time.

## changing

```python
trees = ["oak", "ash", "birch"]

print(sorted(trees), trees)
trees.sort()
print(trees)
```

```output
['ash', 'birch', 'oak'] ['oak', 'ash', 'birch']
['ash', 'birch', 'oak']
```

`sorted`, slices and comprehensions return a new list. `append`, `insert`, `remove`, `pop`, `sort` and `reverse` change the one that you have.

`sort` returns `None`, to remind you that it changed the list itself. So `trees = trees.sort()` sorts your list and then throws it away.

## comparing

```python
first = [1, 2]
second = [1, 2]

print("first is second:", first is second)
print("first == second:", first == second)
```

```output
first is second: False
first == second: True
```

`is` answers the first question. `==` answers the second one, by comparing the lists item by item.

## fixed

```python
park = (3, 4)
x, y = park
print("x:", x, "y:", y)

names = {(3, 4): "City park"}
print(names[park])

try:
    park[0] = 5
except TypeError as error:
    print("TypeError:", error)
```

```output
x: 3 y: 4
City park
TypeError: 'tuple' object does not support item assignment
```

Assigning the parts of a tuple to several names, as in `x, y = park`, is called **unpacking**. A tuple with one item needs a comma, as in `(3,)`, because `(3)` is just the number 3.

Because a tuple can't change, it can be a key in a dictionary, and a list can't. That only works if everything in the tuple is hashable too. A list inside a tuple can still change, so such a tuple can't be a key either.

## costs

So don't take items from the front of a long list with `pop(0)` in a loop. A `collections.deque` is made for that. If you often ask whether something is in the list, use a [set](/lessons/python-dictionaries), which finds it without checking every item. [Arrays in Python](/dsa/dynamic-array#python) shows how a list grows.

## explaining

Answer out loud before you open the points: **what's the difference between a list and a tuple?**

<details>
<summary>What a good answer covers</summary>

- Both are ordered sequences that can hold any type.
- A list can change. A tuple can't after it's created.
- A tuple can be a key in a dictionary if everything in it is hashable. A list can't.
- Use a list for a collection that grows, and a tuple for a few values that belong together.
- A list inside a tuple can still change.

</details>
