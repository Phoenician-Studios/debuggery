The standard library of Java has no graph class. You build one from a `Map` of lists, and `computeIfAbsent` creates the list when a node comes up for the first time. In this example, each record says who follows whom:

```java
record Follow(String from, String to) {}

void main() {
    var follows = List.of(
            new Follow("ana", "bo"), new Follow("ana", "cy"), new Follow("cy", "ana"));

    var graph = new HashMap<String, List<String>>();
    for (var follow : follows) {
        graph.computeIfAbsent(follow.from(), _ -> new ArrayList<>()).add(follow.to());
    }
    IO.println("Ana follows: " + graph.get("ana"));
    IO.println("Bo follows: " + graph.getOrDefault("bo", List.of()));
}
```

```output
Ana follows: [bo, cy]
Bo follows: []
```

`bo` follows nobody, so the map has no entry for them, and `get` would return `null`. `getOrDefault` returns an empty list instead, so a loop over the result doesn't throw a `NullPointerException`.

In interviews, the nodes are often numbered from 0. A list of lists is then simpler and faster than a map. A search needs a queue and a set of the nodes that it has seen. `Set.add` returns `false` if the node was already there, so it checks and marks the node in one step:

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
    IO.println("Reached from 0: " + seen);
}
```

```output
Reached from 0: [0, 1, 2, 3]
```

If your nodes are objects of your own class, make it a `record`. The keys of a `HashMap` need `equals` and `hashCode`, and a record has both.
