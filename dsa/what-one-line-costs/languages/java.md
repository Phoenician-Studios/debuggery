| Operation                                                                        | Cost                  |
| -------------------------------------------------------------------------------- | --------------------- |
| `ArrayList`: `get`, `set`, `size`                                                | O(1)                  |
| `ArrayList`: `add` at the end                                                    | O(1), amortized       |
| `ArrayList`: `add(0, x)`, `remove(0)`, `contains`, `indexOf`                     | O(n)                  |
| `LinkedList`: `get(i)`                                                           | O(n)                  |
| `ArrayDeque`: both ends                                                          | O(1), amortized       |
| `HashMap`, `HashSet`: `get`, `put`, `contains`                                   | O(1) on average       |
| `TreeMap`, `TreeSet`: the same, and `floorKey`, `ceilingKey`, `floor`, `ceiling` | O(log n)              |
| `PriorityQueue`: `add`, `poll`                                                   | O(log n)              |
| `PriorityQueue`: `contains`, `remove(x)`                                         | O(n)                  |
| `List.copyOf`, `substring`, `stream().toList()`                                  | O(size of the result) |

`+=` on a `String` in a loop copies everything each time. Use a `StringBuilder`, which keeps free room at the end like an `ArrayList`. A single line such as `"Hi " + name + "!"` is fine.

`List.copyOf` usually costs nothing if the list is already unmodifiable, as one from `List.of` is, because it returns the same list. This example shows both:

```java
void main() {
    var line = new StringBuilder();
    for (int i = 1; i <= 5; i++) line.append(i).append(' ');
    IO.println("Built from pieces: " + line.toString().strip());

    var fixed = List.of("a", "b");
    IO.println("The copy is the same list: " + (List.copyOf(fixed) == fixed));
}
```

```output
Built from pieces: 1 2 3 4 5
The copy is the same list: true
```

The Javadoc of most collections states their costs in the first few paragraphs.
