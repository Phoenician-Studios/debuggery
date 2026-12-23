Java uses both kinds. `Arrays.sort` on an `int[]` is a form of quicksort, because nobody can tell two equal numbers apart. On objects, it and `List.sort` use a form of merge sort called Timsort, which is stable.

Describe the order with `Comparator`. `thenComparing` settles ties.

```java
record Person(String name, String city) {}

void main() {
    var people = new ArrayList<>(List.of(
            new Person("Emma", "Oslo"), new Person("Zoe", "Lima"), new Person("Ali", "Oslo")));
    people.sort(Comparator.comparing(Person::city).thenComparing(Person::name));
    people.forEach(person -> IO.println(person.city() + " " + person.name()));
}
```

```output
Lima Zoe
Oslo Ali
Oslo Emma
```

`sort` changes the list, so it throws on one from `List.of`. `stream().sorted().toList()` gives you a new one.

Don't compare with subtraction. It overflows when the numbers are far apart, and the answer comes out backwards. `Integer.compare` is always right.

```java
void main() {
    int low = -2_000_000_000;
    int high = 2_000_000_000;
    IO.println(low - high < 0);
    IO.println(Integer.compare(low, high) < 0);
}
```

```output
false
true
```
