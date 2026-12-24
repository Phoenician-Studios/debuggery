> A **sliding window** is a technique for questions about a run of consecutive items. It keeps the result for one run and updates it as the run moves, by adding the item that comes in and removing the one that drops out.

Plenty of interview questions ask about one: the wettest week, the longest run of good days. The slow answer adds up every possible run from scratch. With a window, each item comes in once and drops out once, so the work is O(n).

## When the length is fixed

Here's the most rain in any three days in a row.

```ts
const rain = [2, 0, 5, 9, 1, 0, 4];
const days = 3;

let total = 0;
let wettest = 0;
for (const [day, amount] of rain.entries()) {
  total += amount;
  if (day >= days) total -= rain[day - days] ?? 0;
  if (day >= days - 1) wettest = Math.max(wettest, total);
}
console.log(wettest);
```

```output
15
```

Each day is added once and taken away once. It's the same amount of work whether the window is three days long or three hundred.

## When the length can change

Sometimes you want the longest stretch that follows a rule. Keep two positions, `start` and `end`. This is a form of the **two pointers** technique. Move `end` along one item at a time, and whenever the rule breaks, move `start` until it holds again.

How many chapters in a row can you read in 60 minutes?

```ts
const chapters = [25, 10, 40, 5, 10, 20, 30];
const limit = 60;

let start = 0;
let minutes = 0;
let most = 0;
for (const [end, length] of chapters.entries()) {
  minutes += length;
  while (minutes > limit) {
    minutes -= chapters[start] ?? 0;
    start += 1;
  }
  console.log(chapters.slice(start, end + 1), minutes);
  most = Math.max(most, end - start + 1);
}
console.log(most);
```

```output
[ 25 ] 25
[ 25, 10 ] 35
[ 10, 40 ] 50
[ 10, 40, 5 ] 55
[ 40, 5, 10 ] 55
[ 5, 10, 20 ] 35
[ 10, 20, 30 ] 60
3
```

There's a loop inside a loop, and yet it's fast. `start` only ever moves forward, so over the whole run the inner loop can't take more steps than there are chapters.

## When it works

This works because of two things that are easy to miss. Adding a chapter can only make the total larger, and removing one can only make it smaller. So once a stretch is too long, stretching it further never helps. If some numbers could be negative, that would no longer be true, and you'd need another approach.

And the items have to be in an order where "next to each other" means something. If they're times, sort them first.
