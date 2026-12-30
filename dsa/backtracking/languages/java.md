Java has nothing built in for combinations, so you write the search yourself. A common bug is to save the list without copying it. This method finds all pairs of three letters, first without a copy and then with one:

```java
void choose(int start, List<String> chosen, List<List<String>> answers, boolean copy) {
    if (chosen.size() == 2) {
        answers.add(copy ? List.copyOf(chosen) : chosen);
        return;
    }
    var letters = List.of("a", "b", "c");
    for (int i = start; i < letters.size(); i++) {
        chosen.add(letters.get(i));
        choose(i + 1, chosen, answers, copy);
        chosen.removeLast();
    }
}

void main() {
    var withoutCopy = new ArrayList<List<String>>();
    choose(0, new ArrayList<>(), withoutCopy, false);
    IO.println("Without a copy: " + withoutCopy);

    var withCopy = new ArrayList<List<String>>();
    choose(0, new ArrayList<>(), withCopy, true);
    IO.println("With a copy: " + withCopy);
}
```

```output
Without a copy: [[], [], []]
With a copy: [[a, b], [a, c], [b, c]]
```

Without the copy, all three answers are the same list, and by the time you print it, every letter has been removed again.

To undo a choice, use `removeLast`. In a list of numbers, `remove(x)` is easy to get wrong: with an `int` it removes the item at that index, and with an `Integer` the item that has that value.

```java
void main() {
    var chosen = new ArrayList<>(List.of(5, 1, 9));
    chosen.remove(1);
    IO.println("Without index 1: " + chosen);
    chosen.remove(Integer.valueOf(9));
    IO.println("Without the value 9: " + chosen);
}
```

```output
Without index 1: [5, 9]
Without the value 9: [5]
```

When you build words, use a single `StringBuilder` instead of the list. `builder.setLength(builder.length() - 1)` removes the last letter.
