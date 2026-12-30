> **Binary** is a number system that uses only two digits, 0 and 1. Each digit is called a bit, and each place is worth twice as much as the one to its right.

Computers store every number this way, and usually with a fixed number of bits. You can ignore that until a number gets too large for its bits. An `id` column of type `int` stops accepting rows at 2,147,483,647, a port number can't go above 65,535, and a color channel stops at 255. These limits look random, and in binary each of them is a row of ones.

## Reading binary

In 425, each place is worth ten times the one to its right: 4 hundreds, 2 tens and 5 ones. In binary, the places are worth 1, 2, 4, 8, 16 and so on. JavaScript can convert in both directions:

```ts
console.log('13 in binary:', (13).toString(2));
console.log('1101 place by place:', 1 * 8 + 1 * 4 + 0 * 2 + 1 * 1);
console.log('1101 from text:', parseInt('1101', 2));
console.log('1101 written in code:', 0b1101);
```

```output
13 in binary: 1101
1101 place by place: 13
1101 from text: 13
1101 written in code: 13
```

## Where the limits come from

Every additional bit doubles how many different values you can store, so `n` bits hold `2 ** n` of them. Counting starts at 0, which makes the largest value one less than that:

```ts
for (const bits of [8, 16, 32]) {
  console.log(`${bits} bits: ${2 ** bits} values, from 0 to ${2 ** bits - 1}`);
}
```

```output
8 bits: 256 values, from 0 to 255
16 bits: 65536 values, from 0 to 65535
32 bits: 4294967296 values, from 0 to 4294967295
```

A color channel has 8 bits, and a port number has 16. When a type has to store negative numbers too, half of the values go to them. A signed 32-bit integer, such as that `id` column, therefore stops at 2,147,483,647.

What happens at the limit depends on the language. A database refuses the row. A Java `int` doesn't fail: it wraps around to the lowest value, which is called an **overflow**. JavaScript can show the same thing, because `| 0` converts a number to a signed 32-bit integer:

```ts
const largest = 2 ** 31 - 1;

console.log('Largest value:', largest);
console.log('One more:', (largest + 1) | 0);
```

```output
Largest value: 2147483647
One more: -2147483648
```

A counter that turns negative after two billion is a sign of this bug. Use a type with 64 bits for anything that grows for years, such as ids. Changing the column later means rewriting a large table while people are using it.

## Many answers in one number

Since a bit is 0 or 1, one number can hold a row of answers to yes-or-no questions. Unix file permissions work like this: read is 4, write is 2 and execute, the permission to run the file, is 1, so 6 means read and write. `|` combines two numbers and keeps every bit that's on in either. `&` keeps only the bits that are on in both, so you can check for one of them:

```ts
const READ = 0b100;
const WRITE = 0b010;
const RUN = 0b001;

const permissions = READ | WRITE;
console.log('Permissions:', permissions);
console.log('Can write:', (permissions & WRITE) !== 0);
console.log('Can run:', (permissions & RUN) !== 0);
console.log('Without write:', permissions & ~WRITE);
```

```output
Permissions: 6
Can write: true
Can run: false
Without write: 4
```

The last line removes a permission. `~` flips every bit, so `~WRITE` has all of them on except that one.

You'll meet this in file modes, network masks and older APIs. In your own code, an object with named booleans is easier to read, unless you're storing millions of them. JavaScript's bitwise operators also convert their numbers to 32 bits, so they give wrong answers for larger ones.

**Try it:** `chmod 755` is three of these numbers side by side, for the owner, the group and everyone else. Print each digit with `toString(2)` and work out who can do what.
