In Java, use `HashMap`, which has a bucket in every slot like the first build. It starts with 16 slots and doubles them when it's three quarters full. A bucket that gets long turns into a balanced tree, so the worst case is O(log n) if the keys can be compared with each other.

```java
void main() {
    var votes = new HashMap<String, Integer>();
    for (var name : List.of("Bo", "Ana", "Bo")) votes.merge(name, 1, Integer::sum);

    IO.println("Bo: " + votes.get("Bo"));
    IO.println("Cy: " + votes.get("Cy"));
    IO.println("Cy, or 0: " + votes.getOrDefault("Cy", 0));
    IO.println("Sorted by name: " + new TreeMap<>(votes));
}
```

```output
Bo: 2
Cy: null
Cy, or 0: 0
Sorted by name: {Ana=1, Bo=2}
```

A `HashMap` promises nothing about its order. `LinkedHashMap` keeps the order in which entries were added, and `TreeMap` sorts them by key.

Your own class works as a key only if it overrides both `equals` and `hashCode`, and the two agree: objects that are equal have the same hash code. A record gets both from the compiler. A plain class inherits them from `Object`, which compares by identity, so two objects with the same content are different keys:

```java
record Cell(int row, int column) {}

class PlainCell {
    final int row, column;

    PlainCell(int row, int column) {
        this.row = row;
        this.column = column;
    }
}

void main() {
    IO.println("Record: " + Set.of(new Cell(1, 2)).contains(new Cell(1, 2)));
    IO.println("Plain class: " + Set.of(new PlainCell(1, 2)).contains(new PlainCell(1, 2)));
}
```

```output
Record: true
Plain class: false
```

`get` returns `null` for a missing key, and also for a key that was stored with `null`. `containsKey` tells you which it is. When several threads share a map, use `ConcurrentHashMap`, which doesn't accept `null` at all.
