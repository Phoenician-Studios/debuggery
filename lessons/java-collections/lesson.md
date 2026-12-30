> The **Java Collections Framework** is the set of interfaces and classes that Java provides for groups of objects. Interfaces such as `List`, `Set`, `Map` and `Deque` say what a collection can do, and classes such as `ArrayList` and `HashMap` decide how it does it and how fast.

Choosing the right collection is one of the cheapest ways to make a program fast. To check whether a list contains a value, Java goes through it item by item, while a `HashSet` finds the value directly. With ten items, nobody notices. When we looked up each of 100,000 order numbers this way, the set took about 10 milliseconds, and the list took almost half a minute.

Four questions settle most choices:

- **Do you look things up by a key?** Use a `HashMap`. If you need the keys in order, or the nearest key to a value, use a `TreeMap`.
- **Do you only need to know whether you've seen a value before?** Use a `HashSet`. If the order in which you added the values matters too, use a `LinkedHashSet`.
- **Do you add and remove at the ends?** Use an `ArrayDeque`, for a stack as well as for a queue.
- **None of those?** Use an `ArrayList`.

Declare the variable with the interface, such as `Map` or `List`. The rest of the code then doesn't depend on the class that you picked, and changing it later is a single edit.

## What each one costs

| Class            | Built on         | Find                         | Add                        |
| ---------------- | ---------------- | ---------------------------- | -------------------------- |
| ArrayList        | an array         | by index O(1), by value O(n) | at the end O(1), else O(n) |
| HashMap, HashSet | a hash table     | O(1)                         | O(1)                       |
| TreeMap, TreeSet | a red-black tree | O(log n)                     | O(log n)                   |
| ArrayDeque       | a circular array | at either end O(1)           | at either end O(1)         |

The O(1) of a hash table is an average, and the next section shows what can spoil it. Adding to a collection that's built on an array is **amortized** O(1): now and then the array is full and everything has to be copied to a larger one, but spread over all of the additions, each costs about the same.

## Inside a HashMap

How a `HashMap` works is a common interview question, and it also explains why keys need a correct `hashCode`.

The map is an array of **buckets**. The key's `hashCode` decides which bucket an entry goes into, and `equals` then finds the key among the entries in that bucket. If the entries are spread evenly, each bucket holds only one or two, so finding a key takes the same time in a large map as in a small one. A key must not change while it's in the map, because the map would then look in the wrong bucket.

Two keys can land in the same bucket, which is called a **collision**. That happens even when their hash codes differ, because there are far fewer buckets than possible hash codes. To keep the buckets short, the map doubles its array when it's three quarters full, and spreads the entries out again, which is called rehashing. That fraction is its **load factor**.

If many keys still end up in one bucket, the map turns that bucket into a small tree. Finding a key in it then takes O(log n) instead of O(n), as long as the keys have different hash codes or are `Comparable`.

## Counting and grouping

Two tasks come up again and again: counting how often each value appears, and grouping values by something they share. `Map` has a method for each, and together they replace much of the `if (map.containsKey(...))` code that people write. Here they count a list of words, and group the same words by length:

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

`merge` puts 1 in the map if the key is new, and otherwise combines the old value with 1, here by adding them. `computeIfAbsent` creates the empty list the first time it sees a length, and returns the existing list after that. The `_` stands for a parameter that the lambda doesn't use.

The example uses a `TreeMap` so that the output is in order. A `HashMap` would give the same counts in an order that it doesn't promise, and that order can change when the map grows, so never rely on it.

## One class for stacks and queues

A **stack** gives you back the item that you added last, and a **queue** gives you the one that has waited longest. `ArrayDeque` can be either, depending on the methods that you call:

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

The Java documentation recommends it over the older class `Stack`, and says that it's likely to be faster than a `LinkedList` when used as a queue. When there's nothing left, `poll` returns `null`, while `pop` throws an exception.

Don't use `list.remove(0)` as a queue. An `ArrayList` has to move every remaining item down by one each time, which is O(n) for something that an `ArrayDeque` does in O(1).

## Lists you can't change

`List.of` and `stream.toList()` give you an **unmodifiable** list, and every method that would change it throws an exception. That's useful when you pass a list to other code, because you know that it comes back as it was. It's surprising when you receive one and try to sort it:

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

If you need to change a list that you didn't create yourself, make a copy with `new ArrayList<>(list)` first. That also protects the code that gave it to you.

## Removing while you loop

A sensor sometimes reports a negative reading, and you want to remove those from the list. Removing them inside a `for` loop over that same list fails:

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

Despite its name, a `ConcurrentModificationException` doesn't need a second thread. The `for` loop uses an **iterator**, which remembers how often the list had been changed when the loop began. When that number no longer matches, it throws. This behavior is called **fail-fast**, and it helps you to find a bug early, but it isn't a guarantee: if the removal happens to leave the loop at its end, nothing is thrown, and an item is skipped.

`removeIf` says which items should go and leaves the looping to the list. If you need the loop for other reasons, call `remove()` on the iterator itself.

## Explain it

Answer out loud before you open the points: **what happens inside a `HashMap` when you call `get`?**

<details>
<summary>What a good answer covers</summary>

- The key's `hashCode` picks a bucket in an array.
- `equals` finds the right key among the entries in that bucket.
- That's O(1) on average. Collisions make it slower, and a crowded bucket becomes a tree, so the worst case is O(log n) for keys that are `Comparable`.
- The map grows at its load factor, to keep the buckets short.
- Keys need `equals` and `hashCode` that agree, and must not change while they're in the map.

</details>
