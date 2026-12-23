The costs you'll quote most in Java:

| Operation                  | Cost                                                             |
| -------------------------- | ---------------------------------------------------------------- |
| `ArrayList.add` at the end | O(1), amortized                                                  |
| `HashMap.get`              | O(1) on average, O(log n) at worst for keys that can be compared |
| `TreeMap.get`              | O(log n), always                                                 |
| `Arrays.sort` on objects   | O(n log n), worst case too                                       |
| `list.contains`            | O(n)                                                             |

`HashMap` guards against bad luck. When many keys land in the same slot, it turns that slot into a small tree.

If you know how many items are coming, say so, and nothing has to be moved. `new ArrayList<>(size)` takes the number of items. For a map, use `HashMap.newHashMap(size)`. The number in `new HashMap<>(size)` is its slots, and a map grows before they're all full.

```java
void main() {
    var names = new ArrayList<String>(10_000);
    Map<String, Integer> ages = HashMap.newHashMap(10_000);
    IO.println(names.size() + " " + ages.size());
}
```

```output
0 0
```

Both are empty. The number is only about how much room to set aside.
