An `int` holds up to about 2.1 billion. With 100,000 items, n × n is already past that, and the number wraps around with no error. Your loop counter isn't safe either. Use `long` for anything that counts pairs or combinations.

```java
void main() {
    int items = 100_000;
    IO.println(items * items);
    IO.println((long) items * items);
    IO.println(1 << 31);
}
```

```output
1410065408
10000000000
-2147483648
```

`(long) items * items` turns the first number into a `long` before multiplying. `(long) (items * items)` is too late, because the multiplication inside the parentheses has already overflowed. `Math.multiplyExact` throws an exception when the result doesn't fit.

As a rough guide, expect something like a hundred million simple steps a second, and often more. That makes O(n²) with 10,000 items about a second.
