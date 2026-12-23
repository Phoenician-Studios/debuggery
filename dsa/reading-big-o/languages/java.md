A step isn't always something you can see. A stream is a loop, and it stops as soon as it has the answer. Here it looks at three prices and never reaches the last two.

```java
void main() {
    var looked = new ArrayList<Integer>();
    var first = Stream.of(4, 8, 25, 40, 12)
            .peek(looked::add)
            .filter(price -> price > 10)
            .findFirst();
    IO.println(first.orElseThrow() + " after looking at " + looked);
}
```

```output
25 after looking at [4, 8, 25]
```

It's still O(n), because the price could have been at the end or not there at all.

Timing a small program tells you little in Java. The JVM starts slowly and compiles the busy parts while they run. Use JMH, the benchmark tool from the OpenJDK project, when a real number matters.
