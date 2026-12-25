> A **function** is a named block of code that takes values, called **parameters**, and returns a result. In Python, a function without a `return` returns `None`.

Python functions are flexible. Parameters can have defaults, callers can pass arguments by name, and a function is a value that you can store or pass on. Two rules behind this cause bugs that are hard to explain unless you know them: a default is created only once, and a function looks up the variables around it when it runs, not when it's written.

A restaurant's website calculates what a guest pays, and adds a tip of 10 percent unless they choose another. It counts in cents, so that no fraction gets lost:

```python
def with_tip(cents, percent=10):
    return cents + cents * percent // 100


print(with_tip(4000))
print(with_tip(4000, 15))
print(with_tip(percent=20, cents=4000))
```

```output
4400
4600
4800
```

The names in the definition are parameters, and the values in a call are **arguments**. You can pass them by position or by name. Use the name when the value alone doesn't say what it means: `with_tip(4000, percent=15)` is easier to read than `with_tip(4000, 15)`.

## A default is created only once

Python evaluates a default when it reads the `def`, and uses the same object for every call. For a number that makes no difference. For a list it does, because a list can change. This function adds a name to a guest list, or starts a new one:

```python
def add_guest(name, guests=[]):
    guests.append(name)
    return guests


print("First party:", add_guest("Ana"))
print("Second party:", add_guest("Bo"))
```

```output
First party: ['Ana']
Second party: ['Ana', 'Bo']
```

Ana is on the list for the second party, although nobody invited her there. Both calls left out `guests`, so both used the list that was created with the function. Use `None` as the default, and create the list inside:

```python
def add_guest(name, guests=None):
    if guests is None:
        guests = []
    guests.append(name)
    return guests


print("First party:", add_guest("Ana"))
print("Second party:", add_guest("Bo"))
```

```output
First party: ['Ana']
Second party: ['Bo']
```

The same goes for every default that can change, such as a dictionary or a set.

## What a function can change

A parameter is a new name for the object that the caller passed. If the function changes the object, the caller sees it. If it gives the name another object, the caller doesn't. This function does both:

```python
def update(count, names):
    count = 99
    names.append("Bo")
    names = ["Cy"]


count = 1
names = ["Ana"]
update(count, names)
print(count, names)
```

```output
1 ['Ana', 'Bo']
```

Bo was added to the list that both names referred to at that point. After that, `names = ["Cy"]` made the name inside the function refer to a new list, and the caller's list stayed as it was. For the same reason, `count` is still 1.

People call this **pass by assignment**, because an argument is passed in the same way as `=` works.

## Any number of arguments

`*args` collects extra arguments in a tuple, and `**kwargs` collects extra named ones in a dictionary. Only the stars matter. The names are a convention, and you can choose better ones. A gardener uses it to write down what's planted in each bed:

```python
def plant(bed, *flowers, **care):
    print(bed, flowers, care)


plant("Bed 1", "tulip", "rose", water="daily")

flowers = ["lily", "iris"]
plant("Bed 2", *flowers)
```

```output
Bed 1 ('tulip', 'rose') {'water': 'daily'}
Bed 2 ('lily', 'iris') {}
```

In a call, a star does the opposite, and spreads a list out into separate arguments. You'll mostly see `*args, **kwargs` in code that passes everything on to another function, such as a [decorator](/#/lessons/python-decorators).

## Functions are values

You can pass a function to another one, which calls it when it needs to. That's how you tell `sort` what to sort by. A **lambda** is a small function without a name, limited to a single expression:

```python
trees = [("oak", 21), ("birch", 14), ("ash", 18)]
trees.sort(key=lambda tree: tree[1])
print(trees)
```

```output
[('birch', 14), ('ash', 18), ('oak', 21)]
```

`sort` calls `key` once for each tree, and orders the trees by what it returns, which is their height here. Give a function a name with `def` as soon as it does more than this.

## Variables are looked up when the function runs

A function can use a variable from the code around it. It doesn't store the value that the variable had when the function was created. It looks the variable up each time it runs, which is called **late binding**. A shop creates a function for each of its three buttons, and each should return its size:

```python
buttons = [lambda: size for size in ["S", "M", "L"]]
print([click() for click in buttons])

buttons = [lambda size=size: size for size in ["S", "M", "L"]]
print([click() for click in buttons])
```

```output
['L', 'L', 'L']
['S', 'M', 'L']
```

The first three functions share one variable, `size`. By the time somebody calls them, the loop is done, and `size` is "L". In the second attempt, `size=size` stores the value as a default. Here it helps that a default is evaluated when the function is created, because each function gets the size of its own round.

## Explain it

Answer out loud before you open the points: **what's wrong with `def add(item, items=[])`?**

<details>
<summary>What a good answer covers</summary>

- Python evaluates the default once, when it runs the `def`, and not on every call.
- So every call that leaves `items` out shares the same list, and items from earlier calls are still in it.
- Use `items=None`, and create the list inside the function.
- The same goes for every default that can change, such as a dictionary or a set.

</details>
