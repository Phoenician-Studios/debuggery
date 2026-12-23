`computeIfAbsent` looks made for this, but don't use it with recursion on a `HashMap`. The inner calls change the map while the outer one is still in the middle of it, and Java throws an exception.

```java
final Map<Integer, Long> known = new HashMap<>();

long ways(int stairs) {
    if (stairs <= 1) return 1;
    return known.computeIfAbsent(stairs, n -> ways(n - 1) + ways(n - 2));
}

void main() {
    try {
        IO.println(ways(50));
    } catch (ConcurrentModificationException e) {
        IO.println("Changed while computing");
    }
}
```

```output
Changed while computing
```

Use `get`, then `put`, as in the first build. When the question is a number from 0 to n, an array is simpler and faster than a map. Choose a value for "not known yet", because an `int[]` starts out full of zeros.

```java
long ways(int stairs, long[] known) {
    if (stairs <= 1) return 1;
    if (known[stairs] == 0) known[stairs] = ways(stairs - 1, known) + ways(stairs - 2, known);
    return known[stairs];
}

void main() {
    IO.println(ways(50, new long[51]));
    IO.println((int) ways(50, new long[51]));
}
```

```output
20365011074
-1109825406
```

Counting ways gets large quickly. The second line is what an `int` would have given you, with no warning. Zero is safe as "not known" here, because the real answer is never zero.

For an answer that depends on two things, use a `long[][]`, or a `record` as the key of a map.
