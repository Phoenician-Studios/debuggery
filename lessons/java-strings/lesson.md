> A **string** is a sequence of characters. In Java it's an object of the class `String`, and it's **immutable**: no method changes it. Methods that seem to, such as `toUpperCase`, return a new string.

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

The first `strip` did its work, and nobody kept the result.

## The methods you'll use most

```java
void main() {
    String line = "oak,birch,ash";

    IO.println(line.length());
    IO.println(line.charAt(0));
    IO.println(line.substring(4, 9));
    IO.println(line.contains("ash"));
    IO.println(line.replace(",", " and "));

    String[] trees = line.split(",");
    IO.println(trees.length + " trees, the last is " + trees[2]);
    IO.println(String.join(" / ", trees));
    IO.println("%s has %d letters".formatted(trees[1], trees[1].length()));
}
```

```output
13
o
birch
true
oak and birch and ash
3 trees, the last is ash
oak / birch / ash
birch has 5 letters
```

Positions start at 0. `substring(4, 9)` starts at position 4 and stops before 9. A `String` goes in double quotes, and a single `char` in single quotes.

## Comparing

Compare strings with `equals`. `==` asks whether two variables point to the same object, and two strings with the same letters can be two objects.

```java
void main() {
    String typed = new String("oak");
    IO.println(typed == "oak");
    IO.println(typed.equals("oak"));
    IO.println(typed.equalsIgnoreCase("OAK"));
}
```

```output
false
true
true
```

`==` often works by accident, because Java keeps one copy of each string written in your code, in the **string pool**, and reuses it. It stops working when the text comes from a file or a request. [== and equals](/#/lessons/java-equality) goes further.

## Text and numbers

`+` joins when one side is a string. Java never turns text into a number by itself, so you do it with `parseInt`. It throws a `NumberFormatException` for text that isn't a whole number.

```java
void main() {
    String typed = "5";
    IO.println(typed + 1);
    IO.println(Integer.parseInt(typed) + 1);
}
```

```output
51
6
```

## Building a long string

Because strings are immutable, `text += word` in a loop copies everything so far on every round, which is O(n²) work. `StringBuilder` is a string you can change.

```java
void main() {
    var line = new StringBuilder();
    for (int step = 1; step <= 5; step++) {
        line.append(step).append(' ');
    }
    IO.println(line.toString().strip());

    IO.println("""
            Dear Ana,
              see you at six.""");
}
```

```output
1 2 3 4 5
Dear Ana,
  see you at six.
```

The second part is a text block, for text with more than one line. The indentation that all its lines share is left out. For a few pieces joined with `+` on one line, you don't need a `StringBuilder`.

## Explain it

Answer out loud before you open the points: **what does it mean that a `String` is immutable, and when does it cost you something?**

<details>
<summary>What a good answer covers</summary>

- No method changes a string. `toUpperCase` and the others return a new one, so you have to keep the result.
- Joining with `+=` in a loop copies all the text so far on every round, which is O(n²) work.
- A `StringBuilder` can change, so it avoids those copies.
- For a few pieces on one line, `+` is fine.

</details>
