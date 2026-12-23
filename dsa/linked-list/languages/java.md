`java.util.LinkedList` is linked in both directions. It's both a `List` and a `Deque`, so it will let you call `get(500)`, and it walks there one node at a time. A loop over `get(i)` is O(n²). Use a for-each loop or an iterator.

An iterator is also how you remove while walking. It's standing on the node, so the removal is O(1).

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

`LinkedList` is rarely the best choice. `ArrayDeque` is faster for stacks and queues, and `ArrayList` is faster for nearly everything else.

The linked list worth knowing is the one inside `LinkedHashMap`. It links the entries of a hash map in order, and it can keep them in the order they were last read. Override one method and it's a cache that drops the oldest entry.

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
