Use `ArrayDeque` for both searches: `add` and `remove` make it a queue, `push` and `pop` make it a stack. It refuses `null`, so you can't use that as a marker.

On a grid, a `record` makes a good position. Two records with the same values are equal, so they work in a `HashSet`. Two arrays with the same values aren't.

```java
record Square(int row, int column) {}

void main() {
    var seen = new HashSet<Object>();
    seen.add(new int[] {1, 2});
    IO.println(seen.contains(new int[] {1, 2}));
    seen.add(new Square(1, 2));
    IO.println(seen.contains(new Square(1, 2)));
}
```

```output
false
true
```

To know how many steps you've taken, handle one layer at a time. Read the size of the queue before the inner loop, because the queue grows while you're in it.

```java
void main() {
    var links = Map.of(
            "a", List.of("b", "c"),
            "b", List.of("d"),
            "c", List.of("d"),
            "d", List.<String>of());
    var seen = new HashSet<>(Set.of("a"));
    var queue = new ArrayDeque<>(List.of("a"));
    for (int steps = 0; !queue.isEmpty(); steps++) {
        IO.println(steps + " steps: " + queue);
        for (int left = queue.size(); left > 0; left--) {
            for (var next : links.get(queue.remove())) {
                if (seen.add(next)) queue.add(next);
            }
        }
    }
}
```

```output
0 steps: [a]
1 steps: [b, c]
2 steps: [d]
```

Recursion a few thousand calls deep is fine. Around ten thousand or more, expect a `StackOverflowError` and use a stack of your own.
