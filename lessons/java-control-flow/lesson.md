> A **condition** is an expression that's either true or false, and it decides which code runs. A **loop** runs the same code repeatedly, for as long as a condition is true or once for each item in a collection.

Every rule in a program ends up as one of these two: only members get a discount, or every line of an invoice counts toward the total. They're simple to write, and many everyday bugs come from their edges, such as a value that's exactly at the limit, an empty list, or a loop that runs one time too many.

This program describes the weather. Java tries the conditions from top to bottom, runs the first block whose condition is true, and skips the rest:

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

A condition has to be a `boolean`. JavaScript and Python treat 0, `null` or an empty string as false, but in Java that doesn't compile, so you write out what you mean, such as `count > 0`.

`&&` means "and", and `||` means "or". Both stop as soon as the answer is known, which is called **short-circuit evaluation**. You can rely on that: in `name != null && name.isEmpty()`, the second part only runs when `name` isn't `null`, so it can't fail.

## switch

When you compare one value with a list of possibilities, a `switch` is clearer than a chain of `if` statements. As an expression, it produces a value, here the opening hours of a library for a given day:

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

With arrows, only the matching case runs, and one case can list several values. A `switch` that produces a value has to cover every possibility, so with strings you need a `default`.

In older code you'll see `case "Friday":` with a colon. There, the code continues into the next case unless you write `break`, which is called **fall-through**. A forgotten `break` is a classic bug, so use the arrows in new code.

## Three loops

Java has a loop for each of three situations. The first two in this example go through a list of trees. The third works out how many days a stock of 20 lasts, if 6 are used every day:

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

- The **enhanced for** loop, also called for-each, gives you the items one by one. Start with this one, because there's no counter that you could get wrong.
- The **for** loop with a counter is for when you need the position. Since positions start at 0, write `i < size`, not `i <= size`. Running one time too many or too few is known as an **off-by-one error**.
- The **while** loop is for when you can't know beforehand how often it will run. Check that something inside it brings the end closer. If nothing does, it never stops.

`break` leaves the loop, and `continue` skips to the next round.

## Changing a list while you loop over it

The enhanced for loop keeps track of where it is in the list. If the list changes in the meantime, the loop can't continue safely, and it usually throws a `ConcurrentModificationException`.

This program should remove every score below 5. The first attempt removes the items inside the loop, and the second asks the list to do it:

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

`removeIf` is safe, and it says what you want in a single line. Don't count on the exception to warn you. If the loop happens to remove the second to last item, it ends early without one, and the last item is never checked.
