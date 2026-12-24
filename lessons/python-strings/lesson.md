> A **string** is a sequence of characters. In Python its type is `str`, and it's **immutable**: no method changes it. Methods that seem to, such as `upper`, return a new string.

```python
name = "  Mill Lane "
name.strip()
print(f"[{name}]")

name = name.strip()
print(f"[{name}]")
```

```output
[  Mill Lane ]
[Mill Lane]
```

The first `strip` did its work, and nobody kept the result.

Single and double quotes mean the same. Python has no separate type for one character. `"oak"[0]` is a string of length 1.

## The operations you'll use most

```python
line = "oak,birch,ash"

print(len(line))
print(line[0], line[-1])
print(line[4:9])
print("ash" in line)
print(line.replace(",", " and "))

trees = line.split(",")
print(trees)
print(" / ".join(trees))
```

```output
13
o h
birch
True
oak and birch and ash
['oak', 'birch', 'ash']
oak / birch / ash
```

`line[4:9]` is a **slice**. It starts at position 4 and stops before 9. Leave out a side to go all the way, as in `line[4:]`. A negative position counts from the end. `join` belongs to the separator, not to the list, which looks backward at first.

## f-strings

An `f` before the quotes lets you put any expression in curly brackets. After a colon comes the format.

```python
tree, height = "birch", 14.257
print(f"The {tree} is {height:.1f} m tall")
print(f"{1234567:,} seeds, {0.183:.0%} sprouted")
print(f"{height * 2 = }")
```

```output
The birch is 14.3 m tall
1,234,567 seeds, 18% sprouted
height * 2 = 28.514
```

The last form prints the expression too, which is handy while debugging.

## Comparing

`==` compares the characters. Capitals count, so change both sides first when they shouldn't. `is` asks whether it's the same object, and is wrong for text.

```python
typed = "OAK"
print(typed == "oak")
print(typed.casefold() == "oak".casefold())
```

```output
False
True
```

`casefold` is like `lower`, and also handles letters from other languages, such as the German ß.

## Building a long string

Collect the pieces in a list and `join` them once. Because strings are immutable, `text += piece` may copy everything so far each time around the loop, and that's O(n²) work.

```python
steps = [str(step) for step in range(1, 6)]
print(" ".join(steps))

print("""Dear Ana,
  see you at six.""")
```

```output
1 2 3 4 5
Dear Ana,
  see you at six.
```

Three quotes start a string that can run over several lines. They're also how you write a docstring, the text under a function that says what it does.
