> **Binary** is a way to write numbers with only two digits, 0 and 1. Each digit is called a bit, and each place is worth twice as much as the one to its right.

A table's `id` column stops accepting rows at 2,147,483,647. A port number can't go above 65,535, and a color channel stops at 255. Those limits look random until you write them in binary.

In 425 each place is worth ten times the one to its right: 4 hundreds, 2 tens and 5 ones. Binary works the same way with twos, so the places are worth 1, 2, 4, 8, 16 and so on, and each digit is a 0 or a 1.

```ts
console.log((13).toString(2));
console.log(8 + 4 + 0 + 1);
console.log(parseInt('1101', 2), 0b1101);
```

```output
1101
13
13 13
```

Read `1101` from the left: one 8, one 4, no 2, one 1.

## Where odd limits come from

Every extra bit doubles how many different values you can store, so `n` bits hold `2 ** n` of them. Counting starts at 0, which makes the largest one less than that.

```ts
for (const bits of [8, 16, 32]) {
  console.log(`${bits} bits: ${2 ** bits} values, 0 to ${2 ** bits - 1}`);
}
```

```output
8 bits: 256 values, 0 to 255
16 bits: 65536 values, 0 to 65535
32 bits: 4294967296 values, 0 to 4294967295
```

A color channel has 8 bits and a port number has 16. When negative numbers are needed too, half of the values go to them, so a signed 32-bit integer like that `id` column stops at 2,147,483,647.

A Java `int` that goes past the limit doesn't fail. It wraps round to the lowest value. You can see the same thing in JavaScript, because `| 0` turns a number into a signed 32-bit integer.

```ts
const largest = 2 ** 31 - 1;
console.log(largest);
console.log((largest + 1) | 0);
```

```output
2147483647
-2147483648
```

## Many answers in one number

Since each bit is a 0 or a 1, one number can hold a row of yes-or-no answers. Unix file permissions work like this: read is 4, write is 2 and run is 1, so 6 means read and write.

`|` combines two numbers, keeping every bit that's on in either. `&` keeps only the bits that are on in both, which lets you check for one of them.

```ts
const READ = 0b100;
const WRITE = 0b010;
const RUN = 0b001;

const permissions = READ | WRITE;
console.log(permissions);
console.log((permissions & WRITE) !== 0);
console.log((permissions & RUN) !== 0);
console.log(permissions & ~WRITE);
```

```output
6
true
false
4
```

The last line removes a permission. `~` flips every bit, so `~WRITE` has all of them on except that one.

You'll meet this in file modes, network masks and older APIs. In your own code an object with named booleans is easier to read, unless you're storing millions of them. JavaScript's bitwise operators also work on 32 bits only, so they give wrong answers for bigger numbers.

**Try it:** `chmod 755` is three of these numbers side by side, for the owner, the group and everyone else. Print each digit with `toString(2)` and work out who can do what.
