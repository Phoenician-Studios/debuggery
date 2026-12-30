> A **comparator** is an object that decides the order of two values. Its `compare` method returns a negative number when the first comes before the second, a positive number when it comes after, and zero when they rank the same.

Every list that a person sees needs an order, and usually a rule for ties as well: orders by date, then by number, or search results by score, then by name. If nothing decides the ties, the same screen can show its rows in a different order after each refresh, and people report that as a bug.

There are two ways to give objects an order:

- **`Comparable`** is an interface that the class itself implements, with a method called `compareTo`. It defines the **natural ordering**, and a class has only one: numbers from low to high, text by its characters, dates from early to late.
- **`Comparator`** is a separate object. You can have as many as you like, and you can write one for a class that isn't yours.

Both follow the same rule for the sign of the result. `sort` and `TreeMap` use the natural ordering unless you give them a comparator.

You rarely have to write `compare` by hand. `Comparator` has methods that build one from two pieces of information: what to compare by, and what to do about ties. This program ranks three runners by their time and, if two have the same time, by name:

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

`comparingInt` and `comparingDouble` do the same as plain `comparing`, and avoid boxing each number.

For the opposite direction, add `.reversed()` at the end. It turns the whole comparator around, the rule for ties included. If only one field in a longer chain should be in descending order, write `thenComparing(Runner::age, Comparator.reverseOrder())`.

Sorting a list in Java is **stable**, which means that items that compare as equal keep the order they had. You can therefore sort by name first and by time afterward, and the runners with equal times are still in order of name.

## Don't subtract

You'll come across `(a, b) -> a - b` as a short way to compare two numbers. It has the right sign for small numbers, so it survives most tests. When the numbers are large and have opposite signs, the difference doesn't fit in an `int` and wraps around to the other sign, which is called **integer overflow**:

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

The low number should come first, so the result has to be negative. The subtraction gives a positive one, and a list that's sorted with it ends up in the wrong order without any error. `Integer.compare` is right for every pair, and so is `Comparator.comparingInt`.

## Text that looks like numbers

Text is compared one character at a time, which is called **lexicographic order**. "10" comes before "9", because the character 1 comes before the character 9. File names, version numbers and house numbers all run into this. If the text stands for a number, parse it before you compare.

If it has several parts, split it first, and compare the parts as numbers. Remember that `split` takes a regular expression, in which a dot means any character:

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

`split(".")` treats every character as a separator, so only empty strings are left between them. `split` removes empty strings at the end, and the result is an array with nothing in it. `"\\."` means a real dot.

## Agree with equals

A `TreeSet` compares its items with the comparator alone, and a `TreeMap` does the same with its keys. Neither calls `equals` on them. If the comparator returns 0, the two values are the same to them, and only one is kept. Here, two people have the same age, and one of the comparators looks at nothing else:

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

The first set lost Sam. A comparator that returns 0 exactly when `equals` returns true is called **consistent with equals**. When you sort a list, it doesn't matter whether yours is, because sorting never removes anything. For a sorted set or map it does, so add enough fields to tell any two values apart.

## Explain it

Answer out loud before you open the points: **what's the difference between `Comparable` and `Comparator`?**

<details>
<summary>What a good answer covers</summary>

- `Comparable` is implemented by the class itself, with `compareTo`. It defines the natural ordering, and there's only one.
- `Comparator` is a separate object with `compare`. You can have many, and for classes you didn't write.
- Both return a negative number, zero or a positive number.
- Build one with `Comparator.comparing(...)` and `thenComparing(...)`. Don't subtract, because it can overflow.
- A `TreeSet` treats two values as the same when the comparison gives 0, whatever `equals` says.

</details>
