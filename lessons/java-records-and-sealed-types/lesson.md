> A **record** is a class that carries a fixed set of values: you list its components, and Java writes the constructor, the accessors, `equals`, `hashCode` and `toString`. A **sealed type** is a class or interface that names every type allowed to extend or implement it.

Much of an application consists of small pieces of data that travel between methods: a price with its currency, a date range, the result of a search. Before Java 16, each of these took dozens of lines that somebody had to write and keep correct, and `equals` went wrong as soon as somebody added a field and forgot to compare it. A record takes one line, and the reader knows at once that it's only data.

You can still check the values that go in. A constructor without a parameter list is called a **compact constructor**, and it runs before the fields are set. This record describes a range of numbers, and refuses one that ends before it starts:

```java
record Range(int from, int to) {
    Range {
        if (from > to) throw new IllegalArgumentException(from + " is after " + to);
    }

    int length() {
        return to - from;
    }
}

void main() {
    var range = new Range(3, 10);
    IO.println(range + " has length " + range.length());
    try {
        new Range(5, 1);
    } catch (IllegalArgumentException e) {
        IO.println(e.getMessage());
    }
}
```

```output
Range[from=3, to=10] has length 7
5 is after 1
```

Because every `Range` goes through that check, every `Range` that exists is a valid one. The methods that receive it don't have to check again.

The fields of a record are final, so nobody can assign another value to them. That makes a record **shallowly immutable**: if one of its components is an `ArrayList`, anyone who has the record can still add to that list. To prevent it, write `items = List.copyOf(items);` in the compact constructor, which keeps an unmodifiable copy. A record can implement interfaces, but it can't extend a class.

## A fixed set of choices

Often a value is one of a few alternatives, and each alternative comes with different data. A parcel can be brought to your door, which needs an address, or go to a locker, which needs a number, or wait at the desk, which needs neither. If you put all of that in one class, most of the fields are `null` most of the time, and nothing tells the reader which ones belong together.

A sealed interface with a record for each alternative says it exactly. The allowed types are normally listed after the word `permits`. When they're all in the same file, as they are here, you can leave that list out:

```java
sealed interface Delivery {}
record ToDoor(String address) implements Delivery {}
record ToLocker(int lockerNumber) implements Delivery {}
record Pickup() implements Delivery {}

String describe(Delivery delivery) {
    return switch (delivery) {
        case ToDoor(String address) -> "leave it at " + address;
        case ToLocker(int number) when number < 10 -> "small locker " + number;
        case ToLocker(int number) -> "large locker " + number;
        case Pickup() -> "hold it at the desk";
    };
}

void main() {
    IO.println(describe(new ToDoor("12 Elm Street")));
    IO.println(describe(new ToLocker(4)));
    IO.println(describe(new ToLocker(31)));
    IO.println(describe(new Pickup()));
}
```

```output
leave it at 12 Elm Street
small locker 4
large locker 31
hold it at the desk
```

Each `case` checks the type and takes the record apart in the same step. That's called **pattern matching**, and `ToDoor(String address)` is a **record pattern**. The first case that matches wins, so the locker case with a `when` condition has to come before the general one.

The `switch` has no `default`, and that's deliberate. Because the interface is sealed, the compiler knows every type that can arrive, and checks that the `switch` is **exhaustive**, meaning that it handles all of them. If somebody adds a fourth kind of delivery next year, every `switch` that doesn't handle it stops compiling, and the compiler has found all of the places to change. With a `default`, the new kind would silently end up there.

A type like `Delivery`, whose values each belong to one of a fixed set of alternatives, is called a **sum type**. In TypeScript, the same idea is known as a discriminated union.

## When to use which

- Use an **enum** when the alternatives carry no data of their own, such as `SMALL, MEDIUM, LARGE`.
- Use a **sealed interface with records** when each alternative carries its own data.
- Use an ordinary **interface** when code that you don't control should be able to add alternatives. A sealed one would shut it out.
