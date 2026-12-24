> A **record** is a class that carries a fixed set of values: you list its components, and Java writes the constructor, the accessors, `equals`, `hashCode` and `toString`. A **sealed type** is a class or interface that names every type allowed to extend or implement it.

The fields of a record are final, so they can't be reassigned. A record is **shallowly immutable**: a list inside one can still change. Records can implement interfaces, but they can't extend a class.

You can still check what goes in. A constructor without a parameter list is a **compact constructor**. It runs before the fields are set.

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

Every `Range` that exists is now a valid one, so no other code has to check again.

A record doesn't freeze what its parts point at. If one part is an `ArrayList`, anyone holding the record can still add to it. Write `items = List.copyOf(items);` in the constructor to stop that.

## A fixed set of choices

A sealed interface lists every type that may implement it, after the word `permits`. When they're all in the same file, as here, you can leave that list out. It says that a delivery is one of these three things and nothing else.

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

Each `case` checks the type and takes the record apart in one step. That's **pattern matching**, and `ToDoor(String address)` is a **record pattern**. The first match wins, so the case with a `when` has to come before the general one.

There's no `default`, and that's deliberate. Because the interface is sealed, the compiler can check that the `switch` is **exhaustive**, which means that it handles every case. Add a fourth kind of delivery and it stops compiling until you handle it. With a `default`, the new kind would end up there and nothing would tell you.

A type that's one of a fixed set of shapes is called a **sum type**. In TypeScript, the same idea is a discriminated union.

## When to use which

- Use an **enum** when the choices carry no data of their own, such as `SMALL, MEDIUM, LARGE`.
- Use **sealed records** when each choice carries different data.
- Use an ordinary **interface** when other people should be able to add choices.
