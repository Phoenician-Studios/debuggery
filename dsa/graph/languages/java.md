Java's standard library has no graph. You build one from a `Map` of lists, and `computeIfAbsent` makes the list the first time a node turns up.

```java
record Follow(String from, String to) {}

void main() {
    var follows = List.of(
            new Follow("ana", "bo"), new Follow("ana", "cy"), new Follow("cy", "ana"));

    var graph = new HashMap<String, List<String>>();
    for (var follow : follows) {
        graph.computeIfAbsent(follow.from(), _ -> new ArrayList<>()).add(follow.to());
    }
    IO.println(graph.get("ana"));
    IO.println(graph.getOrDefault("bo", List.of()));
}
```

```output
[bo, cy]
[]
```

`bo` follows nobody, so there's no entry. `getOrDefault` when reading is what keeps that from being a `NullPointerException`.

When nodes are numbered from 0, which is common in interviews, a list of lists is simpler and faster. A search needs a queue and a record of what it has seen. `Set.add` returns false when the item was already there, so it checks and marks in one step.

```java
void main() {
    var graph = List.of(List.of(1, 2), List.of(3), List.of(3), List.of(0));

    var seen = new LinkedHashSet<>(List.of(0));
    var toVisit = new ArrayDeque<>(List.of(0));
    while (!toVisit.isEmpty()) {
        for (int next : graph.get(toVisit.remove())) {
            if (seen.add(next)) toVisit.add(next);
        }
    }
    IO.println(seen);
}
```

```output
[0, 1, 2, 3]
```

If you use your own class as a node, make it a `record`. The keys of a `HashMap` need `equals` and `hashCode`, and a record comes with both.
