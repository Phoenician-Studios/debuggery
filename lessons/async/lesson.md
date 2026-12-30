> A **promise** is an object that stands for the result of work that may not have finished yet, and that can succeed or fail. `await` pauses an `async` function until the promise settles, and lets other code run in the meantime.

Asking a server for data takes time, and a page that stood still while it waited would be unusable. JavaScript therefore starts the work, gives you a promise at once, and carries on. Work that finishes later like this is called **asynchronous**. The difficulty is that your code no longer runs strictly from top to bottom, so you have to know what waits for what.

A promise starts out **pending**. Later, it's either **fulfilled** with a value or **rejected** with an error. Here, somebody gets a cup while the water is heating up:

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

Calling `boilWater` starts it immediately. At its first `await`, it hands back a promise, and the code that called it goes on. Without the line `await boiling`, "pouring" would be printed before the water is ready. A forgotten `await` is behind many bugs that appear only now and then, because the work often finishes in time anyway.

## One after another, or all at once

`await` inside a loop waits for each step before it starts the next, so the times add up. That's right when a step needs the result of the one before it. When the steps are independent, start them together and wait for the group with `Promise.all`. Then it takes about as long as the slowest of them:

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

The lemon cake finished first, and `Promise.all` still returns the results in the order that you passed the promises.

If one of them fails, `Promise.all` rejects immediately with that error, and the others carry on in the background. `Promise.allSettled` waits for every one and reports on each. The lesson on [many requests at once](/lessons/many-requests) shows when to use which.

## Errors arrive when you await

When an error is thrown inside an async function, its promise is rejected. `await` turns that back into an error that you can catch with `try` and `catch`:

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

The `await` has to be inside the `try`. If you call `openShop(7)` there without it, the `try` block is over by the time the promise is rejected, and your `catch` never hears about it.

## Canceling a timer

`setTimeout` returns a value that identifies the timer, which is a number in browsers. If you pass that to `clearTimeout` before the time is up, the function never runs. Clearing a timer that has already run does nothing, so there's no need to check first:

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
