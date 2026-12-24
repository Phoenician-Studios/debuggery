> A **comparator** is an object that decides the order of two values. Its `compare` method returns a negative number when the first comes before the second, a positive number when it comes after, and zero when they rank the same.

You rarely have to write `compare` by hand. Say what to compare by, and what to do about ties.

```java
record Runner(String name, int age, double seconds) {}

void main() {
    var runners = new ArrayList<>(List.of(
        new Runner("Noor", 34, 61.2),
        new Runner("Ben", 29, 58.9),
        new Runner("Ada", 41, 61.2)));

    runners.sort(Comparator.comparingDouble(Runner::seconds).thenComparing(Runner::name));
    for (var runner : runners) IO.println(runner);

    var oldest = Collections.max(runners, Comparator.comparingInt(Runner::age));
    IO.println(oldest.name());
}
```

```output
Runner[name=Ben, age=29, seconds=58.9]
Runner[name=Ada, age=41, seconds=61.2]
Runner[name=Noor, age=34, seconds=61.2]
Ada
```

`comparingInt` and `comparingDouble` skip the boxing that plain `comparing` would do. For the other direction, add `.reversed()` at the end. It turns the whole comparator around, ties included, so for one descending field inside a longer chain write `thenComparing(Runner::age, Comparator.reverseOrder())`.

## Don't subtract

`(a, b) -> a - b` is everywhere, and it's wrong for large numbers of opposite sign. The subtraction overflows, and the answer comes out with the wrong sign.

```java
void main() {
    int low = -2_000_000_000;
    int high = 2_000_000_000;
    IO.println(low - high);
    IO.println(Integer.compare(low, high));
}
```

```output
294967296
-1
```

A negative result means "the first one comes first". Subtraction gives a positive number here, so it claims -2 billion comes after 2 billion. `Integer.compare` is right for every pair.

## Text that looks like numbers

Text sorts one character at a time, so "10" comes before "9". Parse it first. If the text has parts, split it first, and remember that `split` takes a regular expression, where a dot means any character.

```java
void main() {
    IO.println("10".compareTo("9") < 0);
    IO.println("2027.03.14".split(".").length);
    IO.println(Arrays.toString("2027.03.14".split("\\.")));
}
```

```output
true
0
[2027, 03, 14]
```

`split(".")` treats every character as a separator, is left with nothing but empty pieces, and throws them all away.
