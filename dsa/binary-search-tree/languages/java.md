In Java, use `TreeMap`, or `TreeSet` when you only need the keys. Both are red-black trees, which stay balanced, so finding, adding and removing are O(log n).

Their advantage over a `HashMap` is that you can ask for neighbors. `ceiling` returns the first value that's equal or larger, and `floor` the last one that's equal or smaller. `higher` and `lower` leave out the equal ones, and `subSet` returns a range:

```java
void main() {
    var bookings = new TreeSet<>(List.of(1530, 900, 1700, 1100));
    IO.println("All: " + bookings);
    IO.println("First from 3 pm on: " + bookings.ceiling(1500));
    IO.println("Last before that: " + bookings.floor(1500));
    IO.println("After 5 pm: " + bookings.higher(1700));
    IO.println("From 10 am to 4 pm: " + bookings.subSet(1000, 1600));
}
```

```output
All: [900, 1100, 1530, 1700]
First from 3 pm on: 1530
Last before that: 1100
After 5 pm: null
From 10 am to 4 pm: [1100, 1530]
```

A tree never calls `equals`. For a tree, two values are the same when comparing them returns 0. With a comparator that only looks at the length, two words of the same length are the same word, and the second one isn't added. Compare something else as well when the lengths are equal. The documentation calls an ordering consistent with equals when it returns 0 only for values that `equals` calls equal:

```java
void main() {
    var byLength = new TreeSet<>(Comparator.comparingInt(String::length));
    Collections.addAll(byLength, "pear", "fig", "plum");
    IO.println("By length: " + byLength);

    var byLengthAndName = new TreeSet<>(
            Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
    Collections.addAll(byLengthAndName, "pear", "fig", "plum");
    IO.println("By length and name: " + byLengthAndName);
}
```

```output
By length: [fig, pear]
By length and name: [fig, pear, plum]
```

Don't write a comparator as `a - b`. If one number is very large and the other very negative, the subtraction overflows, and the order is wrong. Use `Integer.compare(a, b)`.
