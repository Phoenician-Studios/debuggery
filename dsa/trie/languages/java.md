Java has no trie, but a `TreeSet` answers the same question. It keeps the words sorted, and `subSet` returns a range of them. The range from the prefix up to the prefix followed by the largest `char` contains every word that starts with it:

```java
void main() {
    var words = new TreeSet<>(List.of("care", "dog", "card", "cat", "car"));
    var matches = words.subSet("car", "car" + Character.MAX_VALUE);
    IO.println("Starting with car: " + matches);

    words.add("cargo");
    IO.println("After adding cargo: " + matches);
}
```

```output
Starting with car: [car, card, care]
After adding cargo: [car, card, care, cargo]
```

`subSet` doesn't copy anything. It returns a view of the set, which is why `matches` contains `cargo` in the second line. A `TreeSet` is a balanced tree, so finding the start of the range takes O(log n) comparisons, and you can add words at any time.

If you build a trie yourself, `computeIfAbsent` returns the child that exists, or creates it. A `char` is only half of most emoji, so `toCharArray` splits those in two:

```java
void main() {
    IO.println("Chars in an emoji: " + "🚗".toCharArray().length);
    IO.println("Characters you see: " + "🚗".codePoints().count());
}
```

```output
Chars in an emoji: 2
Characters you see: 1
```

A trie still works with the two halves, because it stores a word and looks it up in the same way.
