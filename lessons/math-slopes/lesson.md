> **Gradient descent** is a way to look for the numbers that make an error as small as possible. It works out which way the error goes down, takes a small step in that direction, and repeats.

You want to show customers how long a delivery will take. You have past deliveries with their distance and time, and a simple idea: time = distance × some number. Which number fits best? Finding it is learning, in the sense that AI models learn.

## Measuring how wrong you are

Pick a number, predict every past delivery with it, and see how far off you are. Squaring the misses stops the ones above from canceling the ones below, and makes big misses count for more.

```ts
const deliveries = [
  { km: 1, minutes: 6 },
  { km: 2, minutes: 11 },
  { km: 4, minutes: 21 },
  { km: 5, minutes: 24 },
];
function error(minutesPerKm: number): number {
  const squares = deliveries.map(({ km, minutes }) => (km * minutesPerKm - minutes) ** 2);
  return squares.reduce((sum, square) => sum + square, 0) / squares.length;
}
for (const guess of [3, 4, 5, 6, 7]) console.log(guess, error(guess));
```

```output
3 49
4 13.5
5 1
6 11.5
7 45
```

The errors form a valley, with the best number at the bottom, somewhere near 5. Here you could try every value. A model has billions of numbers to choose at once, so it needs a better way down.

## Which way is down

Stand at a guess and nudge it a little in both directions. How much the error changes for that nudge is the slope. In math it's called the derivative.

```ts
const deliveries = [
  { km: 1, minutes: 6 },
  { km: 2, minutes: 11 },
  { km: 4, minutes: 21 },
  { km: 5, minutes: 24 },
];
function error(minutesPerKm: number): number {
  const squares = deliveries.map(({ km, minutes }) => (km * minutesPerKm - minutes) ** 2);
  return squares.reduce((sum, square) => sum + square, 0) / squares.length;
}
function slope(at: number): number {
  const nudge = 0.001;
  return (error(at + nudge) - error(at - nudge)) / (2 * nudge);
}
for (const guess of [3, 5, 7]) console.log(guess, slope(guess).toFixed(1));
```

```output
3 -47.0
5 -1.0
7 45.0
```

At 3 the slope is negative: the error drops as the number goes up, so go up. At 7 it's positive, so go down. Near the bottom it's almost flat.

## Taking steps

So move against the slope, a bit at a time, and measure again. This is gradient descent.

```ts
const deliveries = [
  { km: 1, minutes: 6 },
  { km: 2, minutes: 11 },
  { km: 4, minutes: 21 },
  { km: 5, minutes: 24 },
];
function error(minutesPerKm: number): number {
  const squares = deliveries.map(({ km, minutes }) => (km * minutesPerKm - minutes) ** 2);
  return squares.reduce((sum, square) => sum + square, 0) / squares.length;
}
const slope = (at: number) => (error(at + 0.001) - error(at - 0.001)) / 0.002;

function learn(stepSize: number): string {
  let guess = 0;
  const path: string[] = [];
  for (let step = 0; step < 6; step += 1) {
    guess -= stepSize * slope(guess);
    path.push(guess.toFixed(2));
  }
  return path.join(' ');
}
console.log(learn(0.02));
console.log(learn(0.1));
```

```output
2.32 3.57 4.25 4.61 4.81 4.92
11.60 -3.48 16.12 -9.36 23.77 -19.30
```

With a small step size it closes in on the bottom, which is at about 5.04 minutes per km. The steps get shorter by themselves, because the slope gets flatter near the bottom.

With a larger step size it jumps right across the valley and lands higher up on the other side, and each jump is bigger than the last. When someone training a model says that the loss exploded, a step size that's too large is one of the first things to check. Too small has a cost too: it gets there, but takes far more steps.

## From one number to billions

A large model does the same thing, with one slope for each of its numbers. Nudging them one by one would take forever, so training uses backpropagation, which works out all the slopes in a single pass backwards through the model. It also looks at a small random batch of examples for each step, because a rough slope now is worth more than an exact one later.

With that many numbers there are many valleys, and nobody can promise you've found the deepest. In practice a good one is enough.

A small error on the examples you trained on isn't the goal either. Our number would predict a 100 km delivery at over eight hours, because it has never seen a highway. Keep some examples aside, and test on those.

**Try it:** find the largest step size that still settles down. It's somewhere between the two in the last example.
