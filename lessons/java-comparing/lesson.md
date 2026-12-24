> A **comparator** is an object that decides the order of two values. Its `compare` method returns a negative number when the first comes before the second, a positive number when it comes after, and zero when they rank the same.

There are two ways to give objects an order.

- **`Comparable`** is implemented by the class itself, with a method called `compareTo`. It's the **natural order**, and a class has only one: numbers from low to high, text by its characters, dates from early to late.
- **`Comparator`** is a separate object. You can have as many as you like, for a class you didn't write too.

`sort` and `TreeMap` use the natural order unless you give them a comparator. You rarely have to write `compare` by hand. Say what to compare by, and what to do about ties.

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

Sorting a list in Java is **stable**: elements that compare as equal keep the order they had.

`comparingInt` and `comparingDouble` skip the boxing that plain `comparing` would do. For the other direction, add `.reversed()` at the end. It turns the whole comparator around, ties included, so for one descending field inside a longer chain write `thenComparing(Runner::age, Comparator.reverseOrder())`.

## Don't subtract

`(a, b) -> a - b` is a common shortcut, and it's wrong for large numbers of opposite sign. The result doesn't fit in an `int`, so it wraps around to the other sign. That's called **integer overflow**.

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

Text is compared one character at a time, which is called **lexicographic order**, so "10" comes before "9". Parse it first. If the text has parts, split it first, and remember that `split` takes a regular expression, where a dot means any character.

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

`split(".")` treats every character as a separator. That leaves only empty strings, and `split` drops empty strings at the end, so nothing is left.

## Agree with equals

A `TreeSet` and a `TreeMap` never call `equals`. Two values are the same to them when the comparator returns 0. With a comparator that only looks at the age, a `TreeSet` keeps one person of each age.

```java
record Person(String name, int age) {}

void main() {
    var people = List.of(new Person("Iris", 30), new Person("Sam", 30));

    var byAge = new TreeSet<Person>(Comparator.comparingInt(Person::age));
    byAge.addAll(people);
    IO.println(byAge);

    var byAgeAndName = new TreeSet<Person>(
        Comparator.comparingInt(Person::age).thenComparing(Person::name));
    byAgeAndName.addAll(people);
    IO.println(byAgeAndName);
}
```

```output
[Person[name=Iris, age=30]]
[Person[name=Iris, age=30], Person[name=Sam, age=30]]
```

A comparator that returns 0 only for equal values is called **consistent with equals**. For sorting a list it doesn't matter. For a sorted set or map, it decides what gets lost.

## Explain it

Answer out loud before you open the points: **what's the difference between `Comparable` and `Comparator`?**

<details>
<summary>What a good answer covers</summary>

- `Comparable` is implemented by the class itself, with `compareTo`. It defines the natural order, and there's only one.
- `Comparator` is a separate object with `compare`. You can have many, and for classes you didn't write.
- Both return a negative number, zero or a positive number.
- Build one with `Comparator.comparing(...)` and `thenComparing(...)`. Don't subtract, because it can overflow.
- A `TreeSet` treats two values as the same when the comparison gives 0, whatever `equals` says.

</details>
