Java has `Arrays.binarySearch` for arrays and `Collections.binarySearch` for lists. If the item isn't there, the result is negative and still tells you where the item would go: `-(insertion point) - 1`.

```java
void main() {
    int[] lockers = {3, 8, 15, 21, 34, 42};
    IO.println("34 is at: " + Arrays.binarySearch(lockers, 34));

    int result = Arrays.binarySearch(lockers, 9);
    IO.println("Result for 9: " + result);
    IO.println("9 would go at: " + (-result - 1));
}
```

```output
34 is at: 4
Result for 9: -3
9 would go at: 2
```

If several items are equal, there's no promise which one you get. To find the first or the last of them, write the second build. If items are added and removed all the time, use a `TreeSet` or a `TreeMap`. They keep themselves sorted, and `ceiling` and `floor` answer the same questions.

When you write the search yourself, don't calculate the middle as `(low + high) / 2`. The sum of two large indexes can be more than an `int` holds, and then the middle is negative. The JDK itself had this bug for years. `low + (high - low) / 2` can't overflow:

```java
void main() {
    int low = 1_500_000_000;
    int high = 2_000_000_000;
    IO.println("(low + high) / 2: " + (low + high) / 2);
    IO.println("low + (high - low) / 2: " + (low + (high - low) / 2));
}
```

```output
(low + high) / 2: -397483648
low + (high - low) / 2: 1750000000
```
