> A **list** is Python's array: an ordered collection that can grow, shrink and hold values of any type. A **tuple** is a sequence like it that can't be changed after it has been created.

Most programs keep their data in lists, and reading and changing them is easy. The bugs come from something else: a list can have two names. When a function changes a list that it was given, the code that passed it sees the change as well.

A gardener keeps a list of trees to plant. The program adds two, and then takes two away:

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

Positions start at 0, and `-1` is the last item. `append` adds an item at the end, and `insert` adds one at a position. `remove` looks for a value, while `pop` takes the last item and returns it.

Reading a position that doesn't exist raises an `IndexError`, so a wrong position shows up at once.

## Slices and comprehensions

A **slice** is a new list with a part of the old one. A **list comprehension** builds a new list by going through another one, and can change the items, leave some out, or both. This program looks at the temperatures of four days:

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

`degrees[1:3]` starts at position 1 and stops before position 3. The third number in a slice is the step, so `[::-1]` goes backward. A slice never raises an `IndexError`. If the list is too short, you get what there is, which might be an empty list.

Read a comprehension from the middle: for each `d` in `degrees`, if it's above 20, take `d`. When it no longer fits on one line, write a loop.

## Two names, one list

`=` never copies a list. It gives the same list another name. Here somebody plans the shifts in a shop, and starts Tuesday from Monday's list:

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

Cy should only work on Tuesday and is now on Monday's list too, because both names refer to the same list. `copy()` made a new one, so Di wasn't added to Monday.

A copy like this is **shallow**: the new list holds the same items as the old one. If the items are lists themselves, both copies share them. `copy.deepcopy` copies those as well.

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

## Comparing

`==` compares two lists item by item, and `is` asks whether they're the same list:

```python
first = [1, 2]
second = [1, 2]
print("first == second:", first == second)
print("first is second:", first is second)
```

```output
first == second: True
first is second: False
```

This is different in Java and JavaScript. There, `==` and `===` only tell you whether two arrays are the same object.

## Tuples

Use a tuple for a few values that belong together, such as the two coordinates of a place on a map:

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

Assigning the parts of a tuple to several names, as in `x, y = park`, is called **unpacking**. Because a tuple can't change, it can be a key in a dictionary, and a list can't. That only works if everything in the tuple is hashable too. A list inside a tuple can still change, so such a tuple can't be a key either.

A tuple with one item needs a comma, as in `(3,)`. Without it, `(3)` is just the number 3.

## What it costs

Adding or removing at the end and reading by position take the same time however long the list is. `insert(0, …)` and `pop(0)` get slower as it grows, because Python has to move every other item. `in` gets slower too, because it looks at the items one by one.

So use a `collections.deque` when you take items from the front, as in a queue, and a `set` when you often ask whether something is in there. [Arrays in Python](/#/dsa/dynamic-array/python) shows how a list grows.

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
