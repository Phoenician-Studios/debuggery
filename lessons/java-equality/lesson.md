> **Equality** in Java comes in two kinds. `==` is true when two references point to the same object. `equals` is true when two objects represent the same value, provided that their class defines what that means.

Most of the time you want `equals`. `String`, `Integer`, `LocalDate` and records define it by value. A class that doesn't inherits `equals` from `Object`, which gives the same answer as `==`. Primitives such as `int` aren't objects, so for those `==` compares the values.

```java
void main() {
    String typed = new String("mango");
    String stored = "mango";
    IO.println(typed == stored);
    IO.println(typed.equals(stored));
}
```

```output
false
true
```

Two equal string literals are the same object, because Java keeps one copy of each in the **string pool**. So `==` works in a quick test, and stops working when one of the strings comes from a file or a request.

If either side can be null, use `Objects.equals(a, b)`. It never throws.

## Boxed numbers do it too

`int` is a primitive, and `==` is right for it. `Integer` is an object. Java turns one into the other when it has to, which is called **autoboxing**. Boxing uses one shared copy of each `Integer` from -128 to 127, so `==` gives the right answer until the numbers grow.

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

Lists and maps can only hold objects, so numbers you take out of them are boxed. Comparing `list.get(0) == list.get(1)` is this bug.

## equals and hashCode go together

A class you write inherits an `equals` that works like `==`. If you override it, you have to override `hashCode` as well, because the two have a contract: **equal objects must have equal hash codes**. The other way round isn't required. Different objects may share a hash code.

A [`HashMap`](/#/lessons/java-collections) keeps its entries in many small groups, called buckets. It uses the hash code to pick one, and only then calls `equals` on what's in it. Two equal keys with different hashes end up in different buckets.

```java
class Seat {
    final String row;
    final int number;

    Seat(String row, int number) {
        this.row = row;
        this.number = number;
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof Seat seat && row.equals(seat.row) && number == seat.number;
    }
    // No hashCode, so every Seat gets a different one.
}

record Desk(String row, int number) {}

void main() {
    var seats = new HashSet<Seat>(List.of(new Seat("C", 4)));
    IO.println(new Seat("C", 4).equals(new Seat("C", 4)));
    IO.println(seats.contains(new Seat("C", 4)));

    var desks = new HashSet<Desk>(List.of(new Desk("C", 4)));
    IO.println(desks.contains(new Desk("C", 4)));
}
```

```output
true
false
true
```

`equals` has rules of its own. It has to be reflexive (`a.equals(a)`), symmetric (if `a.equals(b)`, then `b.equals(a)`), transitive (if `a` equals `b` and `b` equals `c`, then `a` equals `c`) and consistent (the same answer while nothing changes), and `a.equals(null)` is false. Subclasses that add a field to the comparison usually break symmetry.

A `record` writes `equals`, `hashCode` and `toString` for you, from all of its fields. For a key in a map, or anything else that is only data, start with a record.

One more trap: a key mustn't change while it's in the map. If a field that counts toward the hash changes, the map looks in the wrong bucket and can't find the key again. Records help here too, because their fields are final.

## Explain it

Answer out loud before you open the points: **what's the difference between `==` and `equals`, and why does overriding `equals` mean overriding `hashCode` too?**

<details>
<summary>What a good answer covers</summary>

- `==` asks whether two variables point to the same object. `equals` asks whether two objects count as equal, and a class decides that by overriding it.
- Strings show why it matters. `==` seems to work for literals, because they share one object in the string pool, and fails for text from a file or a request.
- The contract says that equal objects have equal hash codes.
- `HashMap` and `HashSet` choose a bucket by hash code first, and call `equals` only inside that bucket.
- Without a matching `hashCode`, an equal key lands in another bucket. `get` returns null, and a set holds duplicates.
- A hash code that's the same for unequal objects is allowed. It only makes the map slower.

</details>
