> A **remainder** is what's left over when you divide one whole number by another. Most languages calculate it with the `%` operator, which is often called **modulo**.

Remainders turn up wherever something repeats or gets divided into groups: the seconds of a time, the next slide in a slideshow, the server that keeps a customer's data. The calculation itself is simple. The bugs come from negative numbers, and from what happens when the number you divide by changes.

## Splitting an amount into parts

A video player gets the length of a film in seconds and has to show it as hours, minutes and seconds. Each part takes a division or a remainder:

```ts
const total = 3725;

const hours = Math.floor(total / 3600);
const minutes = Math.floor((total % 3600) / 60);
const seconds = total % 60;

const twoDigits = (value: number) => String(value).padStart(2, '0');
console.log(`Length: ${hours}:${twoDigits(minutes)}:${twoDigits(seconds)}`);
```

```output
Length: 1:02:05
```

`Math.floor(total / 3600)` counts the full hours. `total % 3600` is what remains without them, 125 seconds, and the minutes come from that.

## Wrapping around

A remainder is always smaller than the number you divided by. For any `n` that isn't negative, `n % 3` can only be 0, 1 or 2, and those are the positions in a list of three. A slideshow can therefore count upward forever and still get a valid position:

```ts
const slides = ['Beach', 'Forest', 'City'];

for (let step = 0; step < 5; step += 1) {
  const position = step % slides.length;
  console.log(`Step ${step}: position ${position}, ${slides[position]}`);
}
```

```output
Step 0: position 0, Beach
Step 1: position 1, Forest
Step 2: position 2, City
Step 3: position 0, Beach
Step 4: position 1, Forest
```

Clocks work the same way. Five hours after 22:00 is `(22 + 5) % 24`, which is 3.

## Negative numbers

The slideshow also has a button that goes back. In JavaScript, the result of `%` takes the sign of the number on the left, so one step back from the first slide gives -1, and there's no slide at that position. Adding the length and taking the remainder again brings the result back into range:

```ts
const slides = ['Beach', 'Forest', 'City'];
const wrap = (index: number, length: number) => ((index % length) + length) % length;

const previous = 0 - 1;
console.log(`With %: position ${previous % slides.length}, ${slides[previous % slides.length]}`);
console.log(`With wrap: position ${wrap(previous, 3)}, ${slides[wrap(previous, 3)]}`);
```

```output
With %: position -1, undefined
With wrap: position 2, City
```

Languages differ here. Java's `%` behaves like JavaScript's, and `Math.floorMod` does the wrapping for you. In Python, `-1 % 3` is already 2. Check this whenever you move such code from one language to another.

## Sharing work between servers

`id % 3` also divides ids into three groups of about the same size, and the same id always lands in the same group. It's a simple way to decide which of three servers keeps which customer, and a hash map picks a bucket for a key in the same way.

The problem comes when the number of servers changes. This counts how many customers belong to another server once a fourth one is added:

```ts
const ids = Array.from({ length: 1200 }, (_, index) => index + 1);

const onFirstServer = ids.filter((id) => id % 3 === 0);
const moved = ids.filter((id) => id % 3 !== id % 4);

console.log(`Customers: ${ids.length}`);
console.log(`On the first of three servers: ${onFirstServer.length}`);
console.log(`On another server once there are four: ${moved.length}`);
```

```output
Customers: 1200
On the first of three servers: 400
On another server once there are four: 900
```

Three out of four customers move, although the new server only needs a quarter of them. Their data has to be copied, or their cache starts empty. **Consistent hashing** is the usual solution, because adding a server then moves only the share that the new server takes on. [Splitting data](/#/lessons/system-splitting-data) explains how it works.

**Try it:** change the last example to go from 3 servers to 6. How many customers move, and why is it fewer?
