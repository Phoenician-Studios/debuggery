## immutable

```java
void main() {
    String name = "  Mill Lane ";
    name.strip();
    IO.println("[" + name + "]");

    name = name.strip();
    IO.println("[" + name + "]");
}
```

```output
[  Mill Lane ]
[Mill Lane]
```

## operations

```java
void main() {
    String line = "oak,birch,ash";

    IO.println(line.length() + " " + line.charAt(0));
    IO.println(line.substring(4, 9));
    IO.println(line.contains("ash") + " " + line.indexOf("ash"));
    IO.println(line.replace(",", " and "));

    String[] trees = line.split(",");
    IO.println(trees.length + " trees, the last is " + trees[2]);
    IO.println(String.join(" / ", trees));
}
```

```output
13 o
birch
true 10
oak and birch and ash
3 trees, the last is ash
oak / birch / ash
```

A `String` goes in double quotes, and a single `char`, which is what `charAt` returns, in single quotes.

`split` takes a regular expression instead of plain text. For a comma, that makes no difference. A dot, however, means "any character" there, so to split at dots you have to write `split("\\.")`.

## formatting

```java
void main() {
    String tree = "birch";
    double height = 14.257;
    int seeds = 1234567;

    IO.println("The %s is %.1f m tall".formatted(tree, height));
    IO.println("It dropped %,d seeds".formatted(seeds));

    IO.println("""
            Dear Ana,
              see you at six.""");
}
```

```output
The birch is 14.3 m tall
It dropped 1,234,567 seeds
Dear Ana,
  see you at six.
```

Each `%` starts a **format specifier**, which marks the place of a value: `%s` for a string, `%d` for an integer, and `%.1f` for a number with one digit after the point. The result depends on the computer's language settings, so a German one prints 14,3. If a program has to read the text, use `String.format(Locale.ROOT, ...)`.

Text between three double quotes is a **text block**, which can go over several lines. The indentation that all of its lines share is left out, so you can indent it like the rest of your code.

## comparing

```java
void main() {
    String answer = "OAK";
    IO.println(answer.equals("oak"));
    IO.println(answer.equalsIgnoreCase("oak"));

    String typed = new String("oak");
    IO.println(typed == "oak");
    IO.println(typed.equals("oak"));
}
```

```output
false
true
false
true
```

Compare strings with `equals`. The operator `==` checks whether two variables refer to the same object, and two strings with the same characters can be two different objects. Here, `new String` creates a second one on purpose. The same happens when text comes from a file or a request.

`==` often gives the right answer while you're testing, and the wrong one with real input. The lesson on [== and equals](/lessons/java-equality) explains why.

## sorting

```java
void main() {
    var names = new ArrayList<>(List.of("Zoe", "ana", "Émile"));

    names.sort(null);
    IO.println(names);

    names.sort(Collator.getInstance(Locale.ENGLISH));
    IO.println(names);
}
```

```output
[Zoe, ana, Émile]
[ana, Émile, Zoe]
```

`sort(null)` uses the **natural ordering** of strings, which is the one described above. A `Collator` compares them by the rules of a language, which is English here.

## converting

```java
void main() {
    IO.println(Integer.parseInt("41") + 1);

    try {
        Integer.parseInt("forty");
    } catch (NumberFormatException e) {
        IO.println(e.getMessage());
    }
}
```

```output
42
For input string: "forty"
```

`parseInt` throws a `NumberFormatException` for text that isn't an integer, including an empty string or one with spaces around the number. If a person typed the text, expect that to happen, and catch the exception where you can ask them again.

## building

```java
void main() {
    var line = new StringBuilder();
    for (int step = 1; step <= 5; step++) {
        if (step > 1) line.append(", ");
        line.append("step ").append(step);
    }
    IO.println(line);
}
```

```output
step 1, step 2, step 3, step 4, step 5
```

A **`StringBuilder`** holds text that can change, so `append` adds to what's already there. `line += ...` would copy everything each time. You won't notice it with 100 words. With 100,000 short ones, it takes several seconds, and a `StringBuilder` needs about a millisecond.

If you already have the pieces in a list, `String.join(", ", pieces)` does the same. For a few pieces on one line, use `+`. It's easier to read, and the compiler already makes it efficient.

## length

```java
void main() {
    String message = "hi👍";
    String flag = "🇵🇹";

    IO.println(message.length() + " " + message.codePointCount(0, message.length()));
    IO.println(flag.length() + " " + flag.codePointCount(0, flag.length()));
}
```

```output
4 3
4 2
```

`length` counts `char` values, which are 16 bits each. A letter takes one of them, and most emoji take two or more. `codePointCount` counts Unicode code points, so the thumb counts as one. The flag still consists of two code points.

To split a string into what people see as characters, use `BreakIterator.getCharacterInstance()`.

## explaining

<details>
<summary>What a good answer covers</summary>

- No method changes a string. `toUpperCase` and the others return a new one, so you have to store the result.
- That makes strings safe to share between threads and to use as keys in a map.
- Joining with `+=` in a loop copies all of the text so far each time, which is O(n²) work.
- A `StringBuilder` can change, so it avoids those copies. For a few pieces on one line, `+` is fine.

</details>
