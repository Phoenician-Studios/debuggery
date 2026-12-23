Java has no trie either, but `TreeSet` answers the same question. It keeps words sorted, and `subSet` gives you a range of them. A range from the prefix to the prefix followed by the largest `char` covers every word that starts with it.

```java
void main() {
    var words = new TreeSet<>(List.of("care", "dog", "card", "cat", "car"));
    IO.println(words.subSet("car", "car" + Character.MAX_VALUE));

    words.add("cargo");
    IO.println(words.subSet("car", "car" + Character.MAX_VALUE));
}
```

```output
[car, card, care]
[car, card, care, cargo]
```

It's a red-black tree, so finding the start takes O(log n) comparisons and you can add words at any time. `subSet` doesn't copy anything. It's a view, so it changes when the set does.

If you do build a trie, `computeIfAbsent` returns the child that was there or the one it just made. `toCharArray` splits an emoji into two `char` values. That still works in a trie, because both halves are stored and looked up the same way.

```java
void main() {
    IO.println("car".length() + " " + "🚗".length());
    IO.println("🚗".codePoints().count());
}
```

```output
3 2
1
```
