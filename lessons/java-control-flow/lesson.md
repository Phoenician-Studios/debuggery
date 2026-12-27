## conditions

```java
void main() {
    int degrees = 3;

    if (degrees < 0) {
        IO.println("Freezing");
    } else if (degrees < 10) {
        IO.println("Cold");
    } else {
        IO.println("Mild");
    }

    String advice = degrees < 5 ? "Take a coat" : "You'll be fine";
    IO.println(advice);
}
```

```output
Cold
Take a coat
```

The last lines use the **conditional operator**, `condition ? a : b`, which picks one of two values. It suits a short choice like this one. For anything longer, an `if` is easier to read.

## combining

```java
String greet(String name) {
    if (name != null && !name.isEmpty()) {
        return "Hello, " + name;
    }
    return "Hello";
}

void main() {
    IO.println(greet("Ana"));
    IO.println(greet(null));
}
```

```output
Hello, Ana
Hello
```

`&&` means "and", `||` means "or", and `!` means "not". In the second call, `name` is `null`, so `name.isEmpty()` never runs and can't throw a `NullPointerException`.

## truth

```java
void main() {
    Integer unread = 0;
    // if (unread) doesn't compile

    if (unread != null) {
        IO.println(unread + " unread");
    } else {
        IO.println("We could not load this");
    }
}
```

```output
0 unread
```

In Java, a condition has to be a `boolean`. JavaScript and Python also accept a number or a string there, and treat 0 as false. Java makes you write out the comparison, such as `unread != null` or `count > 0`, so 0 can't be mistaken for a missing answer.

## choosing

```java
void main() {
    for (String day : List.of("Sunday", "Holiday", "Friday")) {
        String hours = switch (day) {
            case "Saturday", "Sunday" -> "10 to 4";
            case "Holiday" -> "closed";
            default -> "9 to 6";
        };
        IO.println(day + ": " + hours);
    }
}
```

```output
Sunday: 10 to 4
Holiday: closed
Friday: 9 to 6
```

Here, the `switch` is an expression, so it produces a value. With arrows, only the matching case runs, and one case can list several values. A `switch` that produces a value has to cover every possibility, so with strings you need a `default`.

In older code you'll see `case "Friday":` with a colon. There, the code continues into the next case unless you write `break`, which is called **fall-through**. It's easy to forget that `break`, so use the arrows in new code.

## loops

```java
void main() {
    List<String> trees = List.of("oak", "birch", "ash");

    for (String tree : trees) {
        IO.println(tree);
    }

    for (int i = 0; i < trees.size(); i++) {
        IO.println(i + " " + trees.get(i));
    }

    int stock = 20;
    int days = 0;
    while (stock > 0) {
        stock -= 6;
        days++;
    }
    IO.println("Empty after " + days + " days");
}
```

```output
oak
birch
ash
0 oak
1 birch
2 ash
Empty after 4 days
```

The first one is the **enhanced for** loop, also called for-each. In the second one, write `i < trees.size()` and not `i <= trees.size()`. With `<=`, the last round asks for a position that doesn't exist, and `get` throws an `IndexOutOfBoundsException`.

## removing

```java
void main() {
    var scores = new ArrayList<>(List.of(2, 4, 9, 7));
    try {
        for (Integer score : scores) {
            if (score < 5) scores.remove(score);
        }
    } catch (ConcurrentModificationException e) {
        IO.println("Stopped at " + scores);
    }

    scores = new ArrayList<>(List.of(2, 4, 9, 7));
    scores.removeIf(score -> score < 5);
    IO.println(scores);
}
```

```output
Stopped at [4, 9, 7]
[9, 7]
```

After 2 was removed, the loop noticed that the list had changed and threw a `ConcurrentModificationException`. The `try` is only there so that the example can go on. Don't rely on the exception, because Java doesn't guarantee one. If you remove the second to last item, for example, the loop just ends early.

`removeIf` goes through the list by itself and removes every item for which the condition is true. The lesson on [collections](/lessons/java-collections) shows other ways.

## explaining

<details>
<summary>What a good answer covers</summary>

- Removing an item moves all of the later ones forward by one place, and the loop loses its position.
- An enhanced for loop usually throws a `ConcurrentModificationException`, but that isn't guaranteed.
- A loop with a counter reports nothing, and skips the item after the one that you removed.
- Use `removeIf`, or collect the items to keep in a new list.

</details>
