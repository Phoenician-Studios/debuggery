In Java this is `HashMap`, with a bucket in every slot like the first build. It starts with 16 slots and doubles when it's three quarters full. When one bucket gets long, it turns into a balanced tree, so the worst case is O(log n) if the keys can be compared with each other.

```java
void main() {
    var votes = new HashMap<String, Integer>();
    for (var name : List.of("Bo", "Ana", "Bo")) votes.merge(name, 1, Integer::sum);

    IO.println(votes.get("Bo") + " " + votes.get("Cy") + " " + votes.getOrDefault("Cy", 0));
    IO.println(new TreeMap<>(votes));
}
```

```output
2 null 0
{Ana=1, Bo=2}
```

A `HashMap` promises nothing about order. Use `LinkedHashMap` for the order things were added and `TreeMap` for sorted keys.

Your own class works as a key only if it has both `equals` and `hashCode`, and they agree. A record gives you both. With a plain class that has neither, two equal-looking keys are different.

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
    IO.println(Set.of(new Cell(1, 2)).contains(new Cell(1, 2)));
    IO.println(Set.of(new PlainCell(1, 2)).contains(new PlainCell(1, 2)));
}
```

```output
true
false
```

`get` returns `null` for a missing key and also for a key stored with `null`. `containsKey` tells them apart. When several threads share a map, use `ConcurrentHashMap`, which doesn't accept `null` at all.
