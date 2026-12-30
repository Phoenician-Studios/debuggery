In Java, many steps are hidden in streams, because a stream is a loop too. With a short-circuiting operation such as `findFirst`, it stops as soon as it has the answer. This one looks for the first price above 10, and records every price that it looked at:

```java
void main() {
    var lookedAt = new ArrayList<Integer>();
    var first = Stream.of(4, 8, 25, 40, 12)
            .peek(lookedAt::add)
            .filter(price -> price > 10)
            .findFirst();
    IO.println("Found: " + first.orElseThrow());
    IO.println("Looked at: " + lookedAt);
}
```

```output
Found: 25
Looked at: [4, 8, 25]
```

It's still O(n), because the price could have been the last one, or not there at all.

Measuring a small program tells you little in Java. The JVM starts slowly, and it compiles the busiest parts while they're running. When you need a reliable number, use JMH, the benchmark tool of the OpenJDK project.
