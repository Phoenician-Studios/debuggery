These are the costs that you'll need most often in Java:

| Operation                  | Cost                                                                      |
| -------------------------- | ------------------------------------------------------------------------- |
| `ArrayList.add` at the end | O(1), amortized                                                           |
| `HashMap.get`              | O(1) on average, O(log n) in the worst case for keys that can be compared |
| `TreeMap.get`              | O(log n), always                                                          |
| `Arrays.sort` on objects   | O(n log n), worst case too                                                |
| `list.contains`            | O(n)                                                                      |

`HashMap` protects itself against bad luck. When many keys land in the same slot, it turns that slot into a small balanced tree.

If you know how many items are coming, say so, and the collection never has to move them. `new ArrayList<>(size)` takes the number of items. For a map, use `HashMap.newHashMap(size)`, because the number in `new HashMap<>(size)` means its slots, and a map grows before all of them are used:

```java
void main() {
    var names = new ArrayList<String>(10_000);
    Map<String, Integer> ages = HashMap.newHashMap(10_000);
    IO.println("Names: " + names.size());
    IO.println("Ages: " + ages.size());
}
```

```output
Names: 0
Ages: 0
```

Both are still empty. The number only says how much room to reserve.
