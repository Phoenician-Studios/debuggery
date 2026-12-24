> A **promise** is an object that stands for the result of work that may not have finished yet, and that can succeed or fail. `await` pauses an `async` function until the promise settles, and lets other code run in the meantime.

Asking a server for something takes time, and JavaScript doesn't stop the page while it waits. Until the answer is there, the promise is pending. Then it's either fulfilled with a value or rejected with an error.

```ts
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function boilWater() {
  console.log('kettle on');
  await pause(20);
  console.log('water ready');
}

const boiling = boilWater();
console.log('getting a cup');
await boiling;
console.log('pouring');
```

```output
kettle on
getting a cup
water ready
pouring
```

Calling `boilWater` starts it straight away. At the first `await` it hands back a promise, and the code that called it carries on. If you leave out `await boiling`, "pouring" is printed before the water is ready.

## One after another, or all at once

`await` inside a loop waits for each step before starting the next. That's right when a step needs the one before it. When the steps don't depend on each other, start them all and wait for the group.

```ts
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function bake(cake: string, ms: number) {
  await pause(ms);
  console.log(`${cake} is done`);
  return cake;
}

const cakes = await Promise.all([bake('carrot', 40), bake('lemon', 10)]);
console.log(cakes);
```

```output
lemon is done
carrot is done
[ 'carrot', 'lemon' ]
```

Lemon finished first, but `Promise.all` gives the results in the order you asked for them. If one of them fails, `Promise.all` fails with that error. Use `Promise.allSettled` when you want to hear about every one.

## Errors arrive when you await

When something fails inside an async function, its promise rejects. `await` turns that back into an error you can catch with `try` and `catch`.

```ts
async function openShop(hour: number) {
  if (hour < 9) throw new Error('Still closed');
  return 'open';
}

try {
  console.log(await openShop(10));
  console.log(await openShop(7));
} catch (error) {
  console.log('Could not open:', error instanceof Error ? error.message : error);
}
```

```output
open
Could not open: Still closed
```

The `await` has to be inside the `try`. A promise that nobody awaits can fail without your `catch` hearing about it.

## Cancelling a timer

`setTimeout` returns an id. Pass it to `clearTimeout` before the time is up and the function never runs. Clearing a timer that has already run does nothing, so you don't need to check first.

```ts
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const reminder = setTimeout(() => console.log('call Bo'), 20);
setTimeout(() => console.log('buy milk'), 20);
clearTimeout(reminder);
await pause(50);
```

```output
buy milk
```

## Explain it

Answer out loud before you open the points: **what's the difference between `await` in a loop and `Promise.all`?**

<details>
<summary>What a good answer covers</summary>

- `await` in a loop starts each step after the one before has finished, so the times add up.
- `Promise.all` waits for work that has been started together. It takes about as long as the slowest.
- The results come in the order you passed the promises, not the order they finished.
- `Promise.all` rejects at the first failure, and the others carry on. `Promise.allSettled` reports on every one.
- Use the loop when a step needs the result of the last one.

</details>
