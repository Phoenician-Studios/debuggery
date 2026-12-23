Java has nothing built in for combinations. The bug to watch for is saving the list without copying it. Every answer is then the same list, and it's empty by the time you print it. `List.copyOf` or `new ArrayList<>(chosen)` fixes it.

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
    for (boolean copy : new boolean[] {false, true}) {
        var answers = new ArrayList<List<String>>();
        choose(0, new ArrayList<>(), answers, copy);
        IO.println(answers);
    }
}
```

```output
[[], [], []]
[[a, b], [a, c], [b, c]]
```

To undo on a `List<Integer>`, use `removeLast`. `remove(x)` with an `int` removes by position, and with an `Integer` by value, which is an easy mistake here.

```java
void main() {
    var chosen = new ArrayList<>(List.of(5, 1, 9));
    chosen.remove(1);
    IO.println(chosen);
    chosen.remove(Integer.valueOf(9));
    IO.println(chosen);
}
```

```output
[5, 9]
[5]
```

For words, a `StringBuilder` is the list you change. Undo with `setLength(length - 1)`.
