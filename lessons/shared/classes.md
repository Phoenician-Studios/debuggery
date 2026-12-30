> A **class** is a template for objects. It defines the data that each object holds and the **methods** that work with that data. An object created from a class is called an **instance** of the class.

A class keeps data and the rules about that data in one place. If the balance of an account is a plain number, every piece of code that changes it has to remember that a deposit can't be negative. If the account is a class with a method for deposits, the rule exists once.

## A class and its objects

This class is an account at a bank. It counts in whole cents, and refuses a deposit of 0 or less:

```in-language
account
```

Each object has data of its own, which is why Ana's deposit doesn't affect Bo.

## Private data

The rule about deposits only holds if other code can't go around the method and change the amount directly. Keeping an object's data behind its methods is called **encapsulation**. It also leaves you free to store the data in another way later, because no other code depends on it.

```in-language
private
```

## Data that all objects share

Some data belongs to the class and not to a single object. The length of a route is different for each one, for example, but the number of kilometers in a mile is always the same. A method can belong to the class too, if it doesn't need the data of an object:

```in-language
static
```

## Interfaces

Several classes can often do the same thing in different ways, and the code that uses them shouldn't have to know which one it has. A square and a circle both have an area, and each calculates it differently:

```in-language
interfaces
```

The loop only needs something that has an `area`. If you add a triangle tomorrow, the loop stays as it is.

## Inheritance

A class can take over the data and methods of another one, which is called **inheritance**. The class that inherits is the **subclass**, or child, and the other one is its **superclass**, or parent. A subclass can also replace a method with its own version, which is called **overriding**. A rooster, for example, wakes you just as an alarm does, with a different sound:

```in-language
inheritance
```

`Rooster` has no `ring` of its own, so it uses the one from `Alarm`. That one calls `sound`, and because the object is a rooster, the version in `Rooster` runs.

Use inheritance sparingly. A child class depends on how its parent works inside, so a harmless-looking change to the parent can break every child. Extend a class only when the child really is a kind of the parent. If a class just needs another one's help, let it hold an object of that class and call its methods. This is known as **composition over inheritance**.

## Objects that only hold data

Not every object needs rules. If you only want to keep a few values together, such as the title and the length of a film, there's a shorter way:

```in-language
data
```

## Comparing objects

Two objects can hold the same data and still be two different objects, like two copies of a book. Whether they count as equal depends on the language and on the class:

```in-language
comparing
```

## The four ideas of object-oriented programming

Interviewers often ask for these by name, and the examples above show all of them:

- **Encapsulation:** an object keeps its data behind methods that control how it changes, as `Account` does.
- **Abstraction:** code depends on what something does and leaves out how, as the loop over the shapes does.
- **Inheritance:** a class takes over the data and methods of another, as `Rooster` does.
- **Polymorphism:** the same call does different things, depending on the object, as the call to `area` does.

## Explain it

```in-language
explaining
```
