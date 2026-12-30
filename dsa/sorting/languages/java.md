Java uses two kinds of sort. For an array of primitives such as an `int[]`, `Arrays.sort` uses a dual-pivot quicksort. It isn't stable, but nobody can tell two equal numbers apart. For objects, `Arrays.sort` and `List.sort` use a form of merge sort called Timsort, which is stable.

You describe the order with a `Comparator`, and `thenComparing` decides ties:

```java
record Person(String name, String city) {}

void main() {
    var people = new ArrayList<>(List.of(
            new Person("Emma", "Oslo"), new Person("Zoe", "Lima"), new Person("Ali", "Oslo")));
    people.sort(Comparator.comparing(Person::city).thenComparing(Person::name));
    people.forEach(person -> IO.println(person.city() + ": " + person.name()));
}
```

```output
Lima: Zoe
Oslo: Ali
Oslo: Emma
```

`sort` changes the list, so it throws an `UnsupportedOperationException` on a list from `List.of`. `stream().sorted().toList()` returns a new list instead.

Don't write a comparison as a subtraction. If the numbers are far apart, it overflows, and the order comes out the wrong way around. `Integer.compare` doesn't have that problem:

```java
void main() {
    int low = -2_000_000_000;
    int high = 2_000_000_000;
    IO.println("low - high: " + (low - high));
    IO.println("Integer.compare: " + Integer.compare(low, high));
}
```

```output
low - high: 294967296
Integer.compare: -1
```

`low` is the smaller number, so the result should be negative. The subtraction returns a positive one.
