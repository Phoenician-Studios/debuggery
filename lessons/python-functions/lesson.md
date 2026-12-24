> A **function** is a named block of code that you run by calling it. It takes values called **parameters** and returns a value. In Python, a function without a `return` returns `None`.

```python
def with_tip(bill, percent=10):
    return bill + bill * percent / 100


print(with_tip(40))
print(with_tip(40, 15))
print(with_tip(percent=20, bill=40))
```

```output
44.0
46.0
48.0
```

The names in the definition are parameters, and the values you pass are arguments. `percent=10` is a default, used when nobody passes one. You can pass arguments by position or by name. Names make a call easier to read when there are several.

## A default is made only once

Python evaluates a default when it runs the `def`, not on every call. If the default is a list, every call shares it.

```python
def add_guest(name, guests=[]):
    guests.append(name)
    return guests


print(add_guest("Ana"))
print(add_guest("Bo"))


def add_guest_fixed(name, guests=None):
    if guests is None:
        guests = []
    guests.append(name)
    return guests


print(add_guest_fixed("Ana"))
print(add_guest_fixed("Bo"))
```

```output
['Ana']
['Ana', 'Bo']
['Ana']
['Bo']
```

This is a favorite interview question about Python. Use `None` as the default, and make the list inside.

## What a function can change

A parameter is a new name for the object you passed. Changing that object shows outside the function. Pointing the name at another object doesn't.

```python
def change(count, names):
    count = 99
    names.append("Bo")
    names = ["Cy"]


count = 1
names = ["Ana"]
change(count, names)
print(count, names)
```

```output
1 ['Ana', 'Bo']
```

People call this pass by object reference, or pass by assignment, because it works the same as `=`.

## Any number of arguments

`*args` collects the extra positional arguments in a tuple, and `**kwargs` collects the extra named ones in a dictionary. The names are a habit, and the stars do the work.

```python
def order(table, *dishes, **notes):
    print(table, dishes, notes)


order(4, "soup", "bread", drink="tea")

dishes = ["rice", "beans"]
order(5, *dishes)
```

```output
4 ('soup', 'bread') {'drink': 'tea'}
5 ('rice', 'beans') {}
```

In a call, a star does the opposite and spreads a list out into separate arguments.

## Functions are values

You can pass a function to another function. A `lambda` is a small one without a name, limited to a single expression.

```python
trees = [("oak", 21), ("birch", 14), ("ash", 18)]
trees.sort(key=lambda tree: tree[1])
print(trees)
```

```output
[('birch', 14), ('ash', 18), ('oak', 21)]
```

`key` is called once for each item, and the list is sorted by what it returns. Give a function a proper name with `def` as soon as it does more than this.

## Names are looked up when the function runs

A function can use a variable from around it. It doesn't keep the value the variable had when the function was made. It looks the variable up each time it runs, which is called **late binding**.

```python
rate = 10


def discount(price):
    return price * rate / 100


rate = 25
print(discount(80))

buttons = [lambda: size for size in ["S", "M", "L"]]
print([button() for button in buttons])

buttons = [lambda size=size: size for size in ["S", "M", "L"]]
print([button() for button in buttons])
```

```output
20.0
['L', 'L', 'L']
['S', 'M', 'L']
```

The three functions in the first list share one variable, `size`, and it holds `"L"` once the loop is done. In the second list, `size=size` stores the value as a default. Defaults are evaluated when the function is made, so this time each function has its own.

## Explain it

Answer out loud before you open the points: **what's wrong with `def add(item, items=[])`?**

<details>
<summary>What a good answer covers</summary>

- Python evaluates the default once, when it runs the `def`, and not on every call.
- So every call that leaves `items` out shares the same list, and items from earlier calls are still in it.
- Use `items=None`, and create the list inside the function.
- The same goes for every default that can change, such as a dictionary or a set.

</details>
