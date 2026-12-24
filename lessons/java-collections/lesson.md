> The **Java Collections Framework** is the set of interfaces and classes for groups of objects. `List`, `Set`, `Map` and `Deque` say what a collection can do, and classes such as `ArrayList` and `HashMap` decide how it does it and how fast.

Four questions cover most choices.

- **Do you look things up by a key?** `HashMap`. If you need the keys sorted, or the nearest key to a value, `TreeMap`.
- **Do you only ask "have I seen this"?** `HashSet`. If the order you added things matters too, `LinkedHashSet`.
- **Do you add and remove at the ends?** `ArrayDeque`, for both a stack and a queue.
- **None of those?** `ArrayList`.

Declare the variable with the interface, such as `Map` or `List`. Then you can change your mind in one place.

## Counting and grouping

These two methods replace most of the `if (map.containsKey(...))` code people write.

```java
void main() {
    var words = List.of("pear", "fig", "plum", "fig", "kiwi", "fig");

    Map<String, Integer> counts = new TreeMap<>();
    for (String word : words) counts.merge(word, 1, Integer::sum);
    IO.println(counts);

    Map<Integer, List<String>> byLength = new TreeMap<>();
    for (String word : words) {
        byLength.computeIfAbsent(word.length(), _ -> new ArrayList<>()).add(word);
    }
    IO.println(byLength);
}
```

```output
{fig=3, kiwi=1, pear=1, plum=1}
{3=[fig, fig, fig], 4=[pear, plum, kiwi]}
```

`merge` puts 1 if the key is new and adds 1 if it isn't. `computeIfAbsent` makes the empty list the first time and hands you the existing one after that. The `_` is a parameter nobody needs.

A `HashMap` would give the same counts in no useful order. Never rely on the order you happen to see.

## One class for stacks and queues

`Stack` and `LinkedList` still exist, and `ArrayDeque` beats both. Which end you add to decides what it is.

```java
void main() {
    Deque<String> stack = new ArrayDeque<>();
    stack.push("first");
    stack.push("second");
    IO.println(stack.pop());

    Deque<String> queue = new ArrayDeque<>();
    queue.add("first");
    queue.add("second");
    IO.println(queue.poll());
}
```

```output
second
first
```

`poll` returns null when it's empty, and `pop` throws. Don't use `list.remove(0)` as a queue. An `ArrayList` has to move every other element down one place each time.

## Lists you can't change

`List.of` and `stream.toList()` give you a list that refuses changes. Copy it when you need to change it.

```java
void main() {
    List<Integer> fixed = List.of(3, 1, 2);
    try {
        Collections.sort(fixed);
    } catch (UnsupportedOperationException e) {
        IO.println("can't sort it");
    }

    List<Integer> copy = new ArrayList<>(fixed);
    Collections.sort(copy);
    IO.println(copy + " from " + fixed);
}
```

```output
can't sort it
[1, 2, 3] from [3, 1, 2]
```

## Removing while you loop

A `for` loop over a list breaks if the loop body removes from that list. Say what should go instead.

```java
void main() {
    List<Integer> readings = new ArrayList<>(List.of(4, -1, 7, -3));
    try {
        for (Integer reading : readings) {
            if (reading < 0) readings.remove(reading);
        }
    } catch (ConcurrentModificationException e) {
        IO.println("the list changed during the loop");
    }

    readings = new ArrayList<>(List.of(4, -1, 7, -3));
    readings.removeIf(reading -> reading < 0);
    IO.println(readings);
}
```

```output
the list changed during the loop
[4, 7]
```

The name of that exception makes people look for threads. There's only one here. The loop noticed that the list wasn't the one it started with.
