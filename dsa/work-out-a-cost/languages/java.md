In Java, `contains` on a list compares the items one after the other, so it's a loop. On a `HashSet`, it's a single lookup. This example looks for 100 guests in both. Each `Guest` counts how often it's compared:

```java
final AtomicInteger compared = new AtomicInteger();

record Guest(int number, AtomicInteger compared) {
    @Override
    public boolean equals(Object other) {
        compared.incrementAndGet();
        return other instanceof Guest guest && guest.number == number;
    }

    @Override
    public int hashCode() {
        return number;
    }
}

int comparisons(Collection<Guest> arrived) {
    compared.set(0);
    for (int i = 0; i < 100; i++) arrived.contains(new Guest(i, compared));
    return compared.get();
}

void main() {
    var guests = IntStream.range(0, 100).mapToObj(i -> new Guest(i, compared)).toList();
    IO.println("Comparisons in a list: " + comparisons(guests));
    IO.println("Comparisons in a set: " + comparisons(new HashSet<>(guests)));
}
```

```output
Comparisons in a list: 5050
Comparisons in a set: 100
```

These contain a loop as well: `add(0, item)`, `remove(0)`, `indexOf`, `get` on a `LinkedList`, `String.contains`, and `+=` on a `String`. `list.removeAll(otherList)` is even a loop inside a loop, so pass it a set.
