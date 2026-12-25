An `int` in Java can hold numbers up to about 2.1 billion. With 100,000 items, n × n is already larger, and the result wraps around without an error. A loop counter has the same problem, so use `long` for everything that counts pairs or combinations:

```java
void main() {
    int items = 100_000;
    IO.println("As an int: " + items * items);
    IO.println("As a long: " + (long) items * items);
    IO.println("Converted too late: " + (long) (items * items));
}
```

```output
As an int: 1410065408
As a long: 10000000000
Converted too late: 1410065408
```

`(long) items * items` converts the first number before it multiplies. In the last line, the multiplication inside the parentheses has already overflowed. If you'd rather have an exception than a wrong number, use `Math.multiplyExact`.

As a rough guide, plan with a hundred million simple steps a second. O(n²) with 10,000 items then takes about a second. A loop that only compares numbers can be ten times as fast as that, but most steps do more.
