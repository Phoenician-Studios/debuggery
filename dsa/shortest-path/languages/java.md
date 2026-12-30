With a `PriorityQueue`, Dijkstra's algorithm is short, because the queue returns the nearest place next. You can't change an entry that's already in it. So add the place again, and skip the old entry when it comes out:

```java
record Stop(String place, int distance) {}

void main() {
    var roads = Map.of(
            "a", List.of(new Stop("b", 4), new Stop("c", 1)),
            "b", List.<Stop>of(),
            "c", List.of(new Stop("b", 2)));

    var best = new TreeMap<>(Map.of("a", 0));
    var waiting = new PriorityQueue<>(Comparator.comparingInt(Stop::distance));
    waiting.add(new Stop("a", 0));
    while (!waiting.isEmpty()) {
        var stop = waiting.remove();
        if (stop.distance() > best.get(stop.place())) {
            IO.println("Skipped " + stop.place() + " at " + stop.distance());
            continue;
        }
        for (var road : roads.get(stop.place())) {
            int total = stop.distance() + road.distance();
            if (total < best.getOrDefault(road.place(), Integer.MAX_VALUE)) {
                best.put(road.place(), total);
                waiting.add(new Stop(road.place(), total));
            }
        }
    }
    IO.println("Distances from a: " + best);
}
```

```output
Skipped b at 4
Distances from a: {a=0, b=3, c=1}
```

`b` was added twice, first with the direct road of length 4, and then with the way through `c`. The shorter one came out first, so the other is skipped.

Be careful if you use `Integer.MAX_VALUE` as infinity. If you add the length of a road to it, the sum overflows and comes out negative, which looks like a very short path:

```java
void main() {
    int notReached = Integer.MAX_VALUE;
    IO.println("As an int: " + (notReached + 5));
    IO.println("As a long: " + ((long) notReached + 5));
}
```

```output
As an int: -2147483644
As a long: 2147483652
```

Either skip the places that haven't been reached, as the first example does, or calculate with `long`.
