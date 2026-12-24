> A **condition** is an expression that's either true or false, and it decides which code runs. A **loop** runs the same code again, for as long as a condition is true or once for each item in a collection.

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

The condition has to be a `boolean`. Java doesn't treat 0, `null` or an empty string as false, the way JavaScript and Python do. `&&` means and, `||` means or, and both stop as soon as the answer is known, so `name != null && name.isEmpty()` is safe.

## switch

A `switch` expression picks a value from a list of cases. With arrows, only the matching case runs.

```java
void main() {
    for (String day : List.of("Friday", "Sunday", "Holiday")) {
        String hours = switch (day) {
            case "Saturday", "Sunday" -> "10 to 4";
            case "Monday", "Tuesday", "Wednesday", "Thursday", "Friday" -> "9 to 6";
            default -> "closed";
        };
        IO.println(day + ": " + hours);
    }
}
```

```output
Friday: 9 to 6
Sunday: 10 to 4
Holiday: closed
```

In older code you'll see `case "Friday":` with a colon. There, the code runs on into the next case unless you write `break`.

## Three loops

```java
void main() {
    List<String> trees = List.of("oak", "birch", "ash");

    for (String tree : trees) {
        IO.print(tree + " ");
    }
    IO.println("");

    for (int i = 0; i < trees.size(); i++) {
        IO.print(i + "=" + trees.get(i) + " ");
    }
    IO.println("");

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
oak birch ash
0=oak 1=birch 2=ash
Empty after 4 days
```

- The **enhanced for** loop, also called for-each, is the one to start with. It can't go past the end.
- The **for** loop with a counter is for when you need the position. Write `i < size`, not `i <= size`. Running one time too many or too few is called an off-by-one error.
- The **while** loop is for when you don't know beforehand how often it will run.

`break` leaves the loop, and `continue` goes on with the next round.

## Changing a list while you loop over it

Removing an item inside a for-each loop usually throws a `ConcurrentModificationException`. `removeIf` does the job safely. The `try` is only here to show what happens.

```java
void main() {
    var scores = new ArrayList<>(List.of(4, 9, 2, 7));
    try {
        for (Integer score : scores) {
            if (score < 5) scores.remove(score);
        }
    } catch (ConcurrentModificationException e) {
        IO.println("The list changed during the loop");
    }

    var others = new ArrayList<>(List.of(4, 9, 2, 7));
    others.removeIf(score -> score < 5);
    IO.println(others);
}
```

```output
The list changed during the loop
[9, 7]
```
