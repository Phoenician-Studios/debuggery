In Java this is `TreeMap`, and `TreeSet` when you only need the keys. Both are red-black trees, which stay balanced, so finding, adding and removing are O(log n).

What you use them for is the neighbours. `ceiling` is the first value that's equal or larger, `floor` the last that's equal or smaller, and `higher` and `lower` leave out equal ones. `subSet` gives you a range.

```java
void main() {
    var bookings = new TreeSet<>(List.of(1530, 900, 1700, 1100));
    IO.println(bookings);
    IO.println(bookings.ceiling(1500) + " " + bookings.floor(1500) + " " + bookings.higher(1700));
    IO.println(bookings.subSet(1000, 1600));
    IO.println(bookings.descendingSet());
}
```

```output
[900, 1100, 1530, 1700]
1530 1100 null
[1100, 1530]
[1700, 1530, 1100, 900]
```

A tree never calls `equals`. Two values are the same when comparing them gives 0. With a comparator that only looks at the length, two words of the same length count as one.

```java
void main() {
    var words = new TreeSet<>(Comparator.comparingInt(String::length));
    Collections.addAll(words, "pear", "fig", "plum");
    IO.println(words);

    var fixed = new TreeSet<>(
            Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
    Collections.addAll(fixed, "pear", "fig", "plum");
    IO.println(fixed);
}
```

```output
[fig, pear]
[fig, pear, plum]
```

Don't write a comparator as `a - b`. For large numbers of opposite signs it overflows and gives the wrong answer. Use `Integer.compare(a, b)`.
