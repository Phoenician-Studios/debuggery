> **Gradient descent** is an algorithm that looks for the numbers that make an error as small as possible. It calculates in which direction the error gets smaller, takes a small step that way, and repeats.

It's how AI models learn. A model is a large formula with numbers in it, called its parameters, and training is the search for parameters that make its answers less wrong. The idea is the same for one parameter as for billions, so this lesson uses one. Once you've seen what each step does, you can follow what the settings of a training run change, and why a run fails.

## Measuring the error

A shop wants to tell customers how long a delivery will take. It has the distance and the time of past deliveries, and a simple formula: the time is the distance multiplied by some number of minutes per kilometer. Which number fits best?

To find out, choose a number, use it to predict every past delivery, and measure how far off the predictions are. Squaring each miss keeps predictions that are too high from canceling those that are too low, and it makes large misses count more:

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

for (const guess of [3, 4, 5, 6, 7]) {
  console.log(`${guess} minutes per km: error ${error(guess)}`);
}
```

```output
3 minutes per km: error 49
4 minutes per km: error 13.5
5 minutes per km: error 1
6 minutes per km: error 11.5
7 minutes per km: error 45
```

The errors form a valley with the best number at the bottom, close to 5. With a single number, you could try all of them. With billions of numbers that all affect each other, you can't, so you need to know which way is down.

## Which way is down

Take a guess, change it a tiny bit in both directions, and see how the error changes. The change in the error, divided by the change in the guess, is the **slope**. In mathematics it's called the derivative:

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

function slope(guess: number): number {
  const change = 0.001;
  return (error(guess + change) - error(guess - change)) / (2 * change);
}

for (const guess of [3, 5, 7]) console.log(`Slope at ${guess}: ${slope(guess).toFixed(1)}`);
```

```output
Slope at 3: -47.0
Slope at 5: -1.0
Slope at 7: 45.0
```

At 3 the slope is negative, which means that the error gets smaller when the number goes up. At 7 it's positive, so the number has to go down. Close to the bottom, the slope is almost 0.

## Taking steps

So move the guess against the slope, a little at a time. How far you move for a given slope is called the **learning rate**. This takes six steps from 0, once with a small learning rate and once with a larger one:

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

const slope = (guess: number) => (error(guess + 0.001) - error(guess - 0.001)) / 0.002;

function guesses(learningRate: number): string {
  let guess = 0;
  const path: string[] = [];
  for (let step = 0; step < 6; step += 1) {
    guess -= learningRate * slope(guess);
    path.push(guess.toFixed(2));
  }
  return path.join(', ');
}

console.log('Learning rate 0.02:', guesses(0.02));
console.log('Learning rate 0.1:', guesses(0.1));
```

```output
Learning rate 0.02: 2.32, 3.57, 4.25, 4.61, 4.81, 4.92
Learning rate 0.1: 11.60, -3.48, 16.12, -9.36, 23.77, -19.30
```

With 0.02, the guesses approach the best number, which is about 5.04 minutes per kilometer. The steps get shorter by themselves, because the slope gets flatter toward the bottom.

With 0.1, the first step jumps across the valley and lands higher up on the other side, where the slope is steeper. The next jump is therefore even larger. When a training run reports that its error, usually called the **loss**, grows without limit, a learning rate that's too large is one of the first things to check. One that's too small gets to the bottom as well, and takes far more steps.

## From one number to billions

A large model needs a slope for every one of its parameters, and all of those slopes together are called the **gradient**. Changing them one at a time would take far too long, so training uses **backpropagation**, which calculates all the slopes in one pass backward through the model. Each step also looks at a small random part of the examples, called a batch. The slopes are less exact that way, but you can take many more steps in the same time.

With that many parameters there isn't a single valley, and you can't be sure that you've found the deepest one. In practice, one that's good enough will do.

A small error on past deliveries isn't the goal either. This formula predicts more than eight hours for a delivery over 100 km, because it has only seen short trips in the city. Set some examples aside before the training, and measure the error on those. If it's much larger there, the model has learned its examples by heart, which is called **overfitting**. For distances like that 100 km, you need examples of long trips in the first place.

**Try it:** find the largest learning rate that still settles down. It's between the two in the last example.
