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

Two string literals often are the same object, because Java shares them. That's what makes this bug nasty: `==` works in a quick test and stops working when one of the strings comes from a file or a request.

If either side can be null, use `Objects.equals(a, b)`. It never throws.

## Boxed numbers do it too

`int` is a plain value, and `==` is right for it. `Integer` is an object. Java keeps one shared copy of each `Integer` from -128 to 127, so `==` looks fine until the numbers grow.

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

A class you write inherits an `equals` that works like `==`. If you replace it, you have to replace `hashCode` as well. A `HashMap` uses the hash to pick a bucket, and only then calls `equals` on what's in that bucket. Two equal keys with different hashes end up in different buckets.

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

A `record` writes `equals`, `hashCode` and `toString` for you, from all of its fields. For a key in a map, or anything else that is only data, start with a record.

One more trap: a key mustn't change while it's in the map. If a field that counts toward the hash changes, the map looks in the wrong bucket and can't find the key again. Records help here too, because their fields are final.
