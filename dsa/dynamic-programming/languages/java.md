In Java, `computeIfAbsent` looks like the right method for storing answers, but it doesn't work with recursion on a `HashMap`. The inner calls change the map while the outer one is still using it, and Java throws a `ConcurrentModificationException`. This example counts the ways to climb a staircase if you can take one or two steps at a time:

```java
final Map<Integer, Long> known = new HashMap<>();

long ways(int stairs) {
    if (stairs <= 1) return 1;
    return known.computeIfAbsent(stairs, n -> ways(n - 1) + ways(n - 2));
}

void main() {
    try {
        IO.println("Ways to climb 50 stairs: " + ways(50));
    } catch (ConcurrentModificationException e) {
        IO.println("Threw: " + e.getClass().getSimpleName());
    }
}
```

```output
Threw: ConcurrentModificationException
```

Use `get` and then `put`, as the first build does. If the question is a number from 0 to n, an array is simpler and faster than a map. You need a value that means "not known yet", and an array of numbers is full of zeros at the start. A zero is fine here, because there's always at least one way:

```java
long ways(int stairs, long[] known) {
    if (stairs <= 1) return 1;
    if (known[stairs] == 0) known[stairs] = ways(stairs - 1, known) + ways(stairs - 2, known);
    return known[stairs];
}

void main() {
    long ways = ways(50, new long[51]);
    IO.println("Ways to climb 50 stairs: " + ways);
    IO.println("The same as an int: " + (int) ways);
}
```

```output
Ways to climb 50 stairs: 20365011074
The same as an int: -1109825406
```

The number of ways grows fast. The last line shows what an `int` would have returned, without any error, so use a `long` when you count.

If an answer depends on two things, use a `long[][]`, or a `record` as the key of a map.
