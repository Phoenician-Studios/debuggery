The JDK has no union-find. The usual version is an `int[]`, as in the builds. For items with names, use a `Map`, where an item that's missing is its own leader.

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
}

void main() {
    var devices = new Groups<String>();
    devices.union("kitchen lamp", "hall lamp");
    devices.union("hall lamp", "porch lamp");
    IO.println(devices.find("kitchen lamp").equals(devices.find("porch lamp")));
    IO.println(devices.find("kitchen lamp").equals(devices.find("radio")));
}
```

```output
true
false
```

Compare with `equals`. `==` asks whether two variables hold the same object. With `Integer` it seems to work in small tests, because Java reuses the objects from -128 to 127, and then it fails on larger numbers.

```java
void main() {
    Integer small = 100, sameSmall = 100;
    Integer large = 1000, sameLarge = 1000;
    IO.println(small == sameSmall);
    IO.println(large == sameLarge);
    IO.println(large.equals(sameLarge));
}
```

```output
true
false
true
```

The `find` above is recursive, which reads well but can overflow the stack on a very long path. The loop in the build can't.
