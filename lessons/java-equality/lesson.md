> **Equality** in Java comes in two kinds. `==` is true when two references point to the same object. `equals` is true when two objects represent the same value, provided that their class defines what that means.

Mixing them up is a common bug in Java, because the wrong comparison often gives the right answer. It's right for the small numbers and the words in your tests, and wrong for the values that your customers send.

Most of the time, you want `equals`. `String`, `Integer`, `LocalDate` and records define it by value. A class that doesn't define it inherits `equals` from `Object`, which gives the same answer as `==`. Primitives such as `int` aren't objects, so for those `==` compares the values and is the right choice.

In this example, a shop looks for a fruit that a customer typed. `new String` creates a separate object, as happens when text comes from a file or a request:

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

If both strings had been literals in the code, `==` would have been true as well. Java keeps one copy of each literal in the **string pool** and reuses it, so a quick test with literals doesn't show the bug.

When either side can be `null`, use `Objects.equals(a, b)`. It doesn't throw a `NullPointerException`, and two `null` values count as equal.

## Boxed numbers do it too

An `Integer` is an object that holds an `int`. Java converts an `int` to an `Integer` when it has to, which is called **autoboxing**, and back again, which is called unboxing. To save memory, boxing uses one shared copy of each `Integer` from -128 to 127, known as the Integer cache. So `==` on two `Integer` variables gives the right answer until the numbers grow:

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

You'll meet this one with collections. Lists and maps can only hold objects, so every number that you take out of them is boxed, and `list.get(0) == list.get(1)` compares two references. A test with three items and small numbers passes.

## equals and hashCode go together

If you write a class whose objects should be compared by value, you override `equals`. You then have to override `hashCode` as well, because the two have a contract: **equal objects must have equal hash codes**. The reverse isn't required, so two different objects may share a hash code. It only makes the collections below a little slower.

The contract exists because of collections such as [`HashMap`](/lessons/java-collections) and `HashSet`. They keep their entries in many small groups, called buckets. To find an entry, they use the hash code to choose a bucket, and only then call `equals` on what's inside it. If two equal keys have different hash codes, the map usually looks in the wrong bucket. Even when they share a bucket, it compares the hash codes first and never gets to `equals`.

A theater keeps the seats that are taken in a set. `Seat` overrides only `equals`, while `Desk` is a record, which gets both methods from Java:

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
    // No hashCode, so two equal seats usually get different ones.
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

The two `Seat` objects are equal, and the set still says that the seat isn't there. In the theater, that seat would be sold twice. For the same reason, `get` on a map returns `null` for a key that you know you added, and a set collects duplicates.

`equals` has rules of its own, which the collections rely on:

- **Reflexive:** `a.equals(a)` is true.
- **Symmetric:** if `a.equals(b)`, then `b.equals(a)`.
- **Transitive:** if `a` equals `b` and `b` equals `c`, then `a` equals `c`.
- **Consistent:** the answer stays the same while nothing changes.
- `a.equals(null)` is false.

A subclass that adds a field to the comparison usually breaks symmetry, because the parent doesn't know about that field.

That's a lot to get right by hand, and you rarely have to. A `record` gets `equals`, `hashCode` and `toString` from all of its fields. For a key in a map, or anything else that's only data, start with a record.

## Keys that change

A key must not change while it's in a map. If a field that counts toward the hash code changes, the map looks in the bucket for the new hash code, and the entry is still in the old one. Records help here as well, because their fields are final.

## Explain it

Answer out loud before you open the points: **what's the difference between `==` and `equals`, and why does overriding `equals` mean overriding `hashCode` too?**

<details>
<summary>What a good answer covers</summary>

- `==` asks whether two variables point to the same object. `equals` asks whether two objects count as equal, and a class decides that by overriding it.
- Strings show why it matters. `==` seems to work for literals, because they share one object in the string pool, and fails for text from a file or a request.
- The contract says that equal objects have equal hash codes.
- `HashMap` and `HashSet` choose a bucket by hash code first, and call `equals` only inside that bucket.
- Without a matching `hashCode`, the map doesn't recognize an equal key. `get` returns null, and a set holds duplicates.
- A hash code that's the same for unequal objects is allowed. It only makes the map slower.

</details>
