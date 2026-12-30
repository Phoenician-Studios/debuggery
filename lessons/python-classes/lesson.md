## account

```python
class Account:
    def __init__(self, owner):
        self.owner = owner
        self._cents = 0

    def deposit(self, cents):
        if cents <= 0:
            raise ValueError("Deposit something")
        self._cents += cents

    def summary(self):
        return f"{self.owner} has {self._cents} cents"


ana = Account("Ana")
bo = Account("Bo")
ana.deposit(500)
print(ana.summary())
print(bo.summary())
```

```output
Ana has 500 cents
Bo has 0 cents
```

The data that an object holds is in its **attributes**. Calling the class creates an object, and Python runs `__init__` to set it up.

`self` is the object that the method was called on. Python passes it for you: `ana.deposit(500)` runs `Account.deposit(ana, 500)`. That's why an ordinary method, also called an **instance method**, has `self` as its first parameter.

## private

Python has no `private`. The underscore in `_cents` tells other people not to use the attribute from outside, and nothing stops them. It's a convention that most teams take seriously, because code that writes to `_cents` goes around the check in `deposit`.

With two underscores, Python renames the attribute: `__cents` in `Account` becomes `_Account__cents`. This is called **name mangling**. It keeps a subclass from using the same name by accident, and it doesn't make anything private.

## static

```python
class Route:
    KM_PER_MILE = 1.609344

    def __init__(self, miles):
        self.miles = miles

    def kilometers(self):
        return self.to_kilometers(self.miles)

    @staticmethod
    def to_kilometers(miles):
        return miles * Route.KM_PER_MILE


print(Route(50).kilometers())
print(Route.to_kilometers(10))
```

```output
80.4672
16.09344
```

`@staticmethod` makes `to_kilometers` a **static method**. Python doesn't pass it an object, so it has no `self`, and you can call it on the class, as in `Route.to_kilometers(10)`.

An attribute that you write directly in the class is a **class attribute**, and all objects share it. That's fine for a constant. For a list, it's a bug:

```python
class Team:
    members = []

    def join(self, name):
        self.members.append(name)


red = Team()
blue = Team()
red.join("Ana")
print("Blue team:", blue.members)
```

```output
Blue team: ['Ana']
```

Ana joined the red team and is in both, because there's only one list. Create it in `__init__`, and every team gets its own:

```python
class Team:
    def __init__(self):
        self.members = []

    def join(self, name):
        self.members.append(name)


red = Team()
blue = Team()
red.join("Ana")
print("Blue team:", blue.members)
```

```output
Blue team: []
```

## interfaces

```python
from math import pi


class Square:
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side**2


class Circle:
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return pi * self.radius**2


for shape in [Square(2), Circle(1)]:
    print(f"{shape.area():.2f}")
```

```output
4.00
3.14
```

The two classes have nothing in common except a method called `area`, and the loop needs nothing more. When you call a method, Python looks for it on the object at that moment, whatever its class is. This is called **duck typing**: if it walks like a duck and quacks like a duck, it's treated as a duck. It also makes testing easy, because a test can pass any object that has the right method.

In Java, both classes would have to implement the same **interface**, and the compiler would check that. In Python, a class without `area` fails with an `AttributeError` when the loop gets there. To find the mistake earlier, describe the interface with a `Protocol` and run a type checker.

## inheritance

```python
class Alarm:
    def sound(self):
        return "beep"

    def ring(self):
        return f"{self.sound()} {self.sound()}"


class Rooster(Alarm):
    def sound(self):
        return "cock-a-doodle-doo"


print(Alarm().ring())
print(Rooster().ring())
```

```output
beep beep
cock-a-doodle-doo cock-a-doodle-doo
```

A method that replaces another one can still call the parent's version, with `super().sound()`. If the child has an `__init__` of its own, call `super().__init__(...)` in it, because Python doesn't run the parent's for you.

## data

```python
from dataclasses import dataclass, replace


@dataclass
class Film:
    title: str
    minutes: int


film = Film("Harbor", 96)
longer = replace(film, minutes=120)

print(film.minutes, longer.minutes)
print(film)
```

```output
96 120
Film(title='Harbor', minutes=96)
```

`@dataclass` writes the `__init__` for you, and a readable way to print the object. `replace` creates a new object with some of the values changed. With `@dataclass(frozen=True)`, the attributes can't be assigned again.

## comparing

```python
from dataclasses import dataclass


class Seat:
    def __init__(self, number):
        self.number = number


@dataclass
class Film:
    title: str
    minutes: int


print(Seat(7) == Seat(7))
print(Film("Harbor", 96) == Film("Harbor", 96))
```

```output
False
True
```

Two objects of an ordinary class are only equal if they're the same object, unless the class defines `__eq__`. A dataclass gets an `__eq__` that compares the fields, which are the attributes that the class declares, and only if both objects are of that same class.

## explaining

Answer out loud before you open the points: **what is duck typing, and what do you give up compared with interfaces in Java?**

<details>
<summary>What a good answer covers</summary>

- Python looks for the method when the call runs. The object's class doesn't matter.
- So classes work together without a shared parent, which also makes it easy to pass a stand-in in a test.
- A missing or misspelled method only shows up as an `AttributeError` when that line runs. Java's compiler finds it beforehand.
- Type hints with a `Protocol` bring most of that check back, if you run a type checker.

</details>
