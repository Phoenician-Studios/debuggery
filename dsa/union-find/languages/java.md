The JDK has no union-find. For items with numbers, use an `int[]`, as the builds do. For items with names, use a `Map`, where an item that's missing is its own leader. This example groups lamps that are connected to each other:

```java
class Groups<T> {
    private final Map<T, T> parents = new HashMap<>();

    T find(T item) {
        var parent = parents.getOrDefault(item, item);
        if (parent.equals(item)) return item;
        var leader = find(parent);
        parents.put(item, leader);
        return leader;
    }

    void union(T a, T b) {
        T from = find(a);
        T to = find(b);
        if (!from.equals(to)) parents.put(from, to);
    }

    boolean together(T a, T b) {
        return find(a).equals(find(b));
    }
}

void main() {
    var lamps = new Groups<String>();
    lamps.union("kitchen lamp", "hall lamp");
    lamps.union("hall lamp", "porch lamp");
    IO.println("Kitchen and porch: " + lamps.together("kitchen lamp", "porch lamp"));
    IO.println("Kitchen and garden: " + lamps.together("kitchen lamp", "garden lamp"));
}
```

```output
Kitchen and porch: true
Kitchen and garden: false
```

This version shortens its paths, but it doesn't attach the smaller group to the larger one. An operation then costs O(log n) amortized instead of almost O(1). In an interview, that's fine if you say so. `find` is recursive here, which is short, but a very long path can overflow the stack. The loop in the build can't.

Compare the leaders with `equals`. `==` asks whether two variables refer to the same object. With `Integer`, that seems to work in small tests, because Java reuses the objects from -128 to 127. With larger numbers it fails:

```java
void main() {
    Integer small = 100, sameSmall = 100;
    Integer large = 1000, sameLarge = 1000;
    IO.println("100 with ==: " + (small == sameSmall));
    IO.println("1000 with ==: " + (large == sameLarge));
    IO.println("1000 with equals: " + large.equals(sameLarge));
}
```

```output
100 with ==: true
1000 with ==: false
1000 with equals: true
```
