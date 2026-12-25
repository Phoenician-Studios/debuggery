`java.util.LinkedList` has links in both directions. It's also a `List`, so it lets you call `get(500)`, and then it walks there one node at a time. A loop that calls `get(i)` for every position is O(n²). Use a for-each loop or an iterator instead.

An iterator can also remove items on the way. It's already at the node, so removing it is O(1):

```java
void main() {
    var tasks = new LinkedList<>(List.of("pay rent", "old: call Bo", "buy milk"));
    for (var each = tasks.iterator(); each.hasNext(); ) {
        if (each.next().startsWith("old:")) each.remove();
    }
    tasks.addFirst("stretch");
    IO.println(tasks);
}
```

```output
[stretch, pay rent, buy milk]
```

`LinkedList` is rarely the best choice. `ArrayDeque` is usually faster for stacks and queues, and `ArrayList` for nearly everything else.

The linked list that's worth knowing is the one inside `LinkedHashMap`. It links the entries of a hash map in the order they were added, or, with `true` as the third argument, in the order they were last used. If you override `removeEldestEntry` as well, you have a cache that drops the entry nobody has used for the longest time:

```java
void main() {
    var cache = new LinkedHashMap<String, Integer>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, Integer> eldest) {
            return size() > 2;
        }
    };
    cache.put("notes", 1);
    cache.put("photos", 2);
    cache.get("notes");
    cache.put("mail", 3);
    IO.println(cache.keySet());
}
```

```output
[notes, mail]
```

There's room for two entries. `photos` had to go, because `notes` was read after it.
