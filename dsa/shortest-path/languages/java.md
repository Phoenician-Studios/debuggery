With `PriorityQueue`, Dijkstra is short. The queue gives you the nearest place next. You can't change an entry that's already in it, so add the place again and skip the old entry when it comes out.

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
            IO.println("Skipped " + stop);
            continue;
        }
        for (var road : roads.get(stop.place())) {
            int distance = stop.distance() + road.distance();
            if (distance < best.getOrDefault(road.place(), Integer.MAX_VALUE)) {
                best.put(road.place(), distance);
                waiting.add(new Stop(road.place(), distance));
            }
        }
    }
    IO.println(best);
}
```

```output
Skipped Stop[place=b, distance=4]
{a=0, b=3, c=1}
```

Be careful with `Integer.MAX_VALUE` as infinity. Add anything to it and it turns negative, which looks like a very short path. Skip places that haven't been reached, or use `long`.

```java
void main() {
    int notReached = Integer.MAX_VALUE;
    IO.println(notReached + 5);
}
```

```output
-2147483644
```
