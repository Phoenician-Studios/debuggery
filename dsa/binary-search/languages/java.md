Java has `Arrays.binarySearch` for arrays and `Collections.binarySearch` for lists. If the item isn't there, the result is negative and still tells you where it would go: `-(position) - 1`.

```java
void main() {
    int[] lockers = {3, 8, 15, 21, 34, 42};
    IO.println(Arrays.binarySearch(lockers, 34));

    int result = Arrays.binarySearch(lockers, 9);
    IO.println(result + ", so 9 would go at " + (-result - 1));
}
```

```output
4
-3, so 9 would go at 2
```

When there are several equal items, it doesn't promise which one you get. For the first or last of them, write the second build. If items come and go, `TreeSet` and `TreeMap` keep themselves sorted, and `ceiling` and `floor` answer the same questions.

`(low + high) / 2` can overflow. Two large positions add up to more than an `int` holds, and the middle turns negative. The JDK itself had this bug for years. `low + (high - low) / 2` is safe.

```java
void main() {
    int low = 1_500_000_000;
    int high = 2_000_000_000;
    IO.println((low + high) / 2);
    IO.println(low + (high - low) / 2);
}
```

```output
-397483648
1750000000
```
