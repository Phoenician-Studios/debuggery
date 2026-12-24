> A **remainder** is what's left over when you divide one whole number by another. The `%` operator gives you the remainder, and is often called **modulo**.

A video file says it's 3,725 seconds long, and the player has to show 1:02:05. That takes a division and a remainder.

Divide 17 by 5 and you get 3, with 2 left over. `Math.floor(17 / 5)` gives you the 3, and `17 % 5` gives you the 2. Doing that with 3600 and then 60 splits the seconds up.

```ts
const total = 3725;
const hours = Math.floor(total / 3600);
const minutes = Math.floor((total % 3600) / 60);
const seconds = total % 60;
console.log(hours, minutes, seconds);
```

```output
1 2 5
```

`total % 3600` is what remains once the full hours are taken out, and the minutes come from that.

## Wrapping around

A remainder is always smaller than the number you divided by. So `n % 3` can only be 0, 1 or 2 when `n` is zero or more, and those are the positions in a list of three. Counting up forever goes round and round the list.

```ts
const slides = ['Beach', 'Forest', 'City'];
for (let step = 0; step < 5; step += 1) {
  console.log(step, slides[step % slides.length]);
}
```

```output
0 Beach
1 Forest
2 City
3 Beach
4 Forest
```

Clocks work the same way. Five hours after 22:00 is `(22 + 5) % 24`, which is 3.

## Going backwards

In JavaScript the result takes the sign of the number on the left, so stepping back from the first slide gives -1, and there's nothing at position -1. Adding the length before taking the remainder again brings it back into range.

```ts
const wrap = (index: number, length: number) => ((index % length) + length) % length;
console.log(-1 % 3);
console.log(wrap(-1, 3), wrap(-4, 3), wrap(4, 3));
```

```output
-1
2 2 1
```

Java's `%` behaves like JavaScript's, and `Math.floorMod` does the wrapping for you. In Python, `-1 % 3` is already 2.

## Sharing work between servers

`id % 3` also sorts ids into three groups of about the same size, and the same id always lands in the same group. It's a common way to decide which server keeps which customer, and it's how a hash map picks a bucket.

It has a catch. Watch how many customers move when a fourth server is added.

```ts
const ids = Array.from({ length: 1200 }, (_, index) => index + 1);
const onFirstServer = ids.filter((id) => id % 3 === 0);
const moved = ids.filter((id) => id % 3 !== id % 4);
console.log(onFirstServer.length);
console.log(moved.length);
```

```output
400
900
```

Three out of four customers now belong to a different server, so their data has to be copied or their cache starts empty. Consistent hashing is the usual way around this: adding a server moves only the share that the new server takes on.

**Try it:** change the last example to go from 3 servers to 6. How many customers move, and why is it fewer?
