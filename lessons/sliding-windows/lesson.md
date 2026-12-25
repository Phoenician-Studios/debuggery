> A **sliding window** is a technique for questions about a run of consecutive items. It keeps the result for one run and updates it as the run moves, by adding the item that comes in and removing the one that drops out.

Many interview questions ask about such a run: the wettest week of a year, the longest streak of good days, the busiest hour in a log. The obvious solution adds up every possible run from the beginning, and does most of the additions again and again, because neighboring runs share nearly all of their items. With a window, each item comes in once and drops out once, so the work is O(n).

## When the length is fixed

This program finds the most rain that fell on any three days in a row. Each day, it adds the new amount and subtracts the one from three days before:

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

It does the same amount of work whether the window is three days long or three hundred.

## When the length can change

Other questions ask for the longest run that follows a rule. Then you keep two positions, `start` and `end`, which is a form of the **two pointers** technique. Move `end` forward one item at a time. Whenever the rule is broken, move `start` forward until it holds again.

How many chapters in a row can you read in 60 minutes, if you know how long each of them takes?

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

Although there's a loop inside a loop, this is still O(n). `start` only ever moves forward, so over the whole run, the inner loop can't take more steps than there are chapters. Expect an interviewer to ask you about that.

## When it works

The technique depends on two things, and it's worth saying them out loud in an interview.

First, adding an item must push the result in one direction only. More chapters always take more time, so once a run is too long, making it longer can't help, and moving `start` is the only way forward. If some numbers could be negative, a longer run might fit again, and you'd need another approach.

Second, the items have to be in an order in which being next to each other means something. If they're times, sort them first.
