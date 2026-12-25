> A **string** is a sequence of characters. In Java it's an object of the class `String`, and it's **immutable**, which means that no method can change it. Methods that seem to, such as `toUpperCase`, return a new string.

Most of the data that a program receives arrives as text: form fields, files, JSON, the parts of a URL. Cleaning, splitting and comparing it is everyday work, and each of those has a mistake that's easy to make.

The first mistake follows from immutability. This program removes the spaces around a street name that somebody typed into a form, and it takes two attempts:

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

The first call to `strip` returned a clean string, but nobody kept it, and the compiler doesn't warn you about that. In return for this small inconvenience, you can pass a string to any method, share it between threads or use it as a key in a map, and be sure that nobody changes it.

## The methods you'll use most

A line from a CSV file with the names of three trees is enough to show them:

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

Positions start at 0. The two arguments of `substring(4, 9)` are where it starts and where it stops, and the character at the second position isn't included. That's why the length of the result is simply 9 − 4. A `String` goes in double quotes, and a single `char` in single quotes.

`split` takes a regular expression instead of plain text. For a comma, that makes no difference. A dot, however, means "any character" there, so to split at dots you have to write `split("\\.")`.

## Comparing

Compare strings with `equals`. The operator `==` checks whether two variables refer to the same object, and two strings with the same characters can be two different objects. In this example, `new String` creates a second object on purpose, which is what happens when text comes from a file or a request:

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

What makes this mistake hard to find is that `==` often works while you're testing. Java keeps one copy of each string that's written in your code, in the **string pool**, and reuses it, so two literals really are the same object. The bug appears later, with real input. The lesson on [== and equals](/#/lessons/java-equality) goes further into it.

## Text and numbers

If one side of a `+` is a string, Java joins the two as text. It never turns text into a number by itself, so you have to ask for that with `Integer.parseInt`:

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

`parseInt` throws a `NumberFormatException` for text that isn't a whole number, including an empty string or one with spaces around it. If the text was typed by a person, expect that to happen, and decide what your program answers.

## Building a long string

Immutability has one real cost. In a loop, `text += word` creates a new string on every round and copies all of the text so far into it. For n words of similar length, that's O(n²) work. You won't notice it with 100 words. With 100,000 short ones, it takes several seconds, and the `StringBuilder` below needs about a millisecond.

A **`StringBuilder`** holds text that can change, so it adds to what's already there without copying everything each time. The example also shows a **text block**, which is the easiest way to write text with more than one line:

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

In a text block, the indentation that all of the lines share is left out, so you can indent it like the rest of your code. For a few pieces that you join on one line, use `+`. It's easier to read, and the compiler already makes it efficient.

## Explain it

Answer out loud before you open the points: **what does it mean that a `String` is immutable, and when does it cost you something?**

<details>
<summary>What a good answer covers</summary>

- No method changes a string. `toUpperCase` and the others return a new one, so you have to keep the result.
- That makes strings safe to share between threads and to use as keys in a map.
- Joining with `+=` in a loop copies all of the text so far on every round, which is O(n²) work.
- A `StringBuilder` can change, so it avoids those copies. For a few pieces on one line, `+` is fine.

</details>
