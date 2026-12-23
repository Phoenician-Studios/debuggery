| Operation                                                    | Cost                  |
| ------------------------------------------------------------ | --------------------- |
| `ArrayList`: `get`, `set`, `size`                            | O(1)                  |
| `ArrayList`: `add` at the end                                | O(1), amortized       |
| `ArrayList`: `add(0, x)`, `remove(0)`, `contains`, `indexOf` | O(n)                  |
| `LinkedList`: `get(i)`                                       | O(n)                  |
| `ArrayDeque`: both ends                                      | O(1), amortized       |
| `HashMap`, `HashSet`: `get`, `put`, `contains`               | O(1) on average       |
| `TreeMap`, `TreeSet`: the same, and `floor`, `ceiling`       | O(log n)              |
| `PriorityQueue`: `add`, `poll`                               | O(log n)              |
| `PriorityQueue`: `contains`, `remove(x)`                     | O(n)                  |
| `List.copyOf`, `substring`, `stream().toList()`              | O(size of the result) |

`List.copyOf` is free if the list already can't be changed. It gives you the same one back.

`+=` on a `String` in a loop does copy everything each time. Use a `StringBuilder`, which has spare room like an `ArrayList`. A single line such as `"Hi " + name + "!"` is fine.

```java
void main() {
    var line = new StringBuilder();
    for (int i = 1; i <= 5; i++) line.append(i).append(' ');
    IO.println(line.toString().strip());

    var fixed = List.of("a", "b");
    IO.println(List.copyOf(fixed) == fixed);
}
```

```output
1 2 3 4 5
true
```

The Javadoc of most collections states these costs in its first few paragraphs.
