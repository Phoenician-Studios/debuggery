`list` is a dynamic array of references. The objects themselves live elsewhere in memory, so one list can hold any mix of types. CPython grows it by about an eighth each time, which is gentler than doubling and still a multiple, so `append` stays O(1) on average.

```python
names = ["Bo", "Cy"]
names.append("Dee")
names.insert(0, "Ana")
print(names, names[-1])
print(names[1:3])
```

```output
['Ana', 'Bo', 'Cy', 'Dee'] Dee
['Bo', 'Cy']
```

`append` and `pop()` are fast. `insert(0, x)` and `pop(0)` move everything, so use `collections.deque` when you need the front. A slice is always a copy, and it costs as much as its length.

Because a list holds references, multiplying one repeats the same object. This grid has one row, three times.

```python
grid = [[0] * 2] * 3
grid[0][0] = 9
print(grid)

grid = [[0] * 2 for _ in range(3)]
grid[0][0] = 9
print(grid)
```

```output
[[9, 0], [9, 0], [9, 0]]
[[9, 0], [0, 0], [0, 0]]
```

For a real block of numbers side by side, use `array.array`, or NumPy when you also want to do maths on them.
