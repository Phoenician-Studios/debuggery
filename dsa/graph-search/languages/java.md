Use an `ArrayDeque` for both searches. With `add` and `remove` it's a queue, and with `push` and `pop` it's a stack.

On a grid, use a `record` for the position. Two records with the same values are equal, so you can find one in a `HashSet`. Two arrays with the same values aren't equal:

```java
record Square(int row, int column) {}

void main() {
    var seen = new HashSet<Object>();
    seen.add(new int[] {1, 2});
    IO.println("As an array: " + seen.contains(new int[] {1, 2}));
    seen.add(new Square(1, 2));
    IO.println("As a record: " + seen.contains(new Square(1, 2)));
}
```

```output
As an array: false
As a record: true
```

To know how many steps you've taken, handle one level at a time. Read the size of the queue before the inner loop starts, because the queue grows during the loop:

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
        IO.println("Steps: " + steps + ", nodes: " + queue);
        for (int left = queue.size(); left > 0; left--) {
            for (var next : links.get(queue.remove())) {
                if (seen.add(next)) queue.add(next);
            }
        }
    }
}
```

```output
Steps: 0, nodes: [a]
Steps: 1, nodes: [b, c]
Steps: 2, nodes: [d]
```

A few thousand nested calls are fine in Java. From about ten thousand on, a recursive search can end in a `StackOverflowError`, so use a stack of your own.
