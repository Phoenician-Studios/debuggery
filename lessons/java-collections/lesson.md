> The **Java Collections Framework** is the set of interfaces and classes for groups of objects. `List`, `Set`, `Map` and `Deque` say what a collection can do, and classes such as `ArrayList` and `HashMap` decide how it does it and how fast.

Four questions cover most choices.

- **Do you look things up by a key?** `HashMap`. If you need the keys sorted, or the nearest key to a value, `TreeMap`.
- **Do you only ask "have I seen this"?** `HashSet`. If the order you added things matters too, `LinkedHashSet`.
- **Do you add and remove at the ends?** `ArrayDeque`, for both a stack and a queue.
- **None of those?** `ArrayList`.

Declare the variable with the interface, such as `Map` or `List`. Then the rest of the code doesn't depend on the class you picked, and changing it is one edit.

## What each one costs

| Class            | Built on         | Find                         | Add                        |
| ---------------- | ---------------- | ---------------------------- | -------------------------- |
| ArrayList        | an array         | by index O(1), by value O(n) | at the end O(1), else O(n) |
| HashMap, HashSet | a hash table     | O(1)                         | O(1)                       |
| TreeMap, TreeSet | a red-black tree | O(log n)                     | O(log n)                   |
| ArrayDeque       | a circular array | at either end O(1)           | at either end O(1)         |

The O(1) of a hash table is an average, and adding to an array-based one is **amortized** O(1): now and then it's full and copies everything to a bigger array.

A `HashMap` is an array of **buckets**. The key's `hashCode` decides the bucket, and `equals` finds the key among the entries in it. When two keys land in the same bucket, that's a **collision**. It can happen even if their hash codes differ, because there are far fewer buckets than hash codes. When the map is three quarters full, which is its **load factor**, it doubles the array and spreads the entries out again, so the buckets stay short. If many keys still end up in one bucket, that bucket becomes a small tree, and finding a key in it takes O(log n) instead of O(n), provided that the keys are `Comparable`.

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

A `HashMap` would give the same counts in an order it doesn't promise. That order can change when the map grows, so never rely on it.

## One class for stacks and queues

`ArrayDeque` is both. A **stack** takes from the end you added to last, and a **queue** takes from the other end. The documentation recommends it over the older `Stack`, and says it's likely faster than `LinkedList` as a queue.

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

`List.of` and `stream.toList()` give you an **unmodifiable** list: every method that would change it throws. Copy it when you need to change it.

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

Despite its name, the exception doesn't need a second thread. The `for` loop uses an **iterator**, which remembers how often the list had been changed when the loop began. When that number no longer matches, it throws. This is called **fail-fast**, and it's a help for finding bugs, not a guarantee: if the removal happens to leave the loop at its end, nothing is thrown and an element is skipped.

If you need the loop itself, call `remove()` on the iterator.

## Explain it

Answer out loud before you open the points: **what happens inside a `HashMap` when you call `get`?**

<details>
<summary>What a good answer covers</summary>

- The key's `hashCode` picks a bucket in an array.
- `equals` finds the right key among the entries in that bucket.
- That's O(1) on average. Collisions make it slower, and a crowded bucket becomes a tree, so the worst case is O(log n) for keys that are `Comparable`.
- The map grows at its load factor, to keep the buckets short.
- Keys need `equals` and `hashCode` that agree, and mustn't change while they're in the map.

</details>
