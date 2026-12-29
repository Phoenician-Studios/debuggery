`list` is a dynamic array of references. The objects themselves are elsewhere in memory, so one list can hold values of any type. CPython grows it by about an eighth each time. That's less than doubling, but the capacity still multiplies, so `append` is O(1) amortized.

```python
names = ["Bo", "Cy"]
names.append("Dee")
names.insert(0, "Ana")
print(names)
print("Last:", names[-1])
print("Indexes 1 and 2:", names[1:3])
```

```output
['Ana', 'Bo', 'Cy', 'Dee']
Last: Dee
Indexes 1 and 2: ['Bo', 'Cy']
```

`append` and `pop()` are fast. `insert(0, x)` and `pop(0)` move every other item, so use `collections.deque` when you need the front. A slice of a list is always a copy, and it costs as much as it is long.

Because a list holds references, multiplying it repeats the same object. The first grid here has the same row three times, so a change in one row shows up in all of them. The second one creates a new row each time:

```python
grid = [[0] * 2] * 3
grid[0][0] = 9
print("Same row:", grid)

grid = [[0] * 2 for _ in range(3)]
grid[0][0] = 9
print("Three rows:", grid)
```

```output
Same row: [[9, 0], [9, 0], [9, 0]]
Three rows: [[9, 0], [0, 0], [0, 0]]
```

For numbers that are really stored side by side, use `array.array`, or NumPy if you also want to calculate with them.
