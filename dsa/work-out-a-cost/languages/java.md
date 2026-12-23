`contains` and `remove` on a list are loops, and so is `get` on a `LinkedList`. Here a loop over a list calls `contains` on another. The record counts how often it's compared.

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
    IO.println("List: " + comparisons(guests));
    IO.println("Set: " + comparisons(new HashSet<>(guests)));
}
```

```output
List: 5050
Set: 100
```

Other loops in disguise: `add(0, item)`, `remove(0)`, `indexOf`, `String.contains`, and `+=` on a `String` inside a loop. `list.removeAll(otherList)` is a loop inside a loop. Pass it a set.
