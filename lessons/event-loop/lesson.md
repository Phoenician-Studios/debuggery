> The **event loop** is how JavaScript handles many things on one thread. It takes the next job from a queue, runs it to the end, and then takes the next one.

When something finishes later, such as a timer or a request, its callback goes into a queue. It runs once the code that's running now has finished and the call stack is empty.

There are two queues. Timers, clicks and network events wait in the **task queue**, which many people call the macrotask queue. What comes after an `await` or in a `.then` waits in the **microtask queue**, which is emptied first, every time.

```ts
setTimeout(() => console.log('4. timer'), 0);

Promise.resolve().then(() => console.log('3. promise'));

async function work() {
  console.log('1. inside work');
  await null;
  console.log('3. after await');
}
void work();

console.log('2. end of the script');
```

```output
1. inside work
2. end of the script
3. promise
3. after await
4. timer
```

The whole script runs before either queue gets a turn. Then the two microtasks run, in the order they were added. The timer comes last, although it was set first and asked for 0 milliseconds. The number is the shortest it will wait, not a promise to be on time.

An async function runs like any other until its first `await`. That's why "inside work" came before "end of the script".

```walkthrough
event-loop
```

## Nothing else runs while your code does

If a function takes 300 milliseconds, the page can't react to a click for 300 milliseconds. Making it `async` doesn't help, because the work still happens in the same place, one thing at a time.

```ts
const start = performance.now();
let late = 0;
setTimeout(() => {
  late = performance.now() - start;
}, 10);

while (performance.now() - start < 60) {
  // Busy. Think of sorting a very large list.
}
console.log('done being busy');

await new Promise((resolve) => setTimeout(resolve, 20));
console.log(late >= 60 ? 'the 10 ms timer had to wait' : 'the timer was on time');
```

```output
done being busy
the 10 ms timer had to wait
```

## Give others a turn

Split long work into pieces, and let the task queue run between them. An `await` on a finished promise isn't enough: it only goes to the microtask queue, which is emptied before anything else gets a turn.

```ts
const nextTurn = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

async function addUp(numbers: readonly number[], pause: () => Promise<void>) {
  let total = 0;
  for (let i = 0; i < numbers.length; i += 2) {
    total += (numbers[i] ?? 0) + (numbers[i + 1] ?? 0);
    console.log(`  total so far: ${total}`);
    await pause();
  }
}

const click = () => setTimeout(() => console.log('  the click is handled'), 0);

console.log('awaiting a finished promise');
click();
await addUp([1, 2, 3, 4], () => Promise.resolve());
await nextTurn();

console.log('awaiting a timer');
click();
await addUp([1, 2, 3, 4], nextTurn);
```

```output
awaiting a finished promise
  total so far: 3
  total so far: 10
  the click is handled
awaiting a timer
  total so far: 3
  the click is handled
  total so far: 10
```

For really heavy work, use a Web Worker. It runs beside the page with an event loop of its own, and the page stays quick however long the work takes. This site runs your code in one.

## Explain it

Answer out loud before you open the points: **what gets printed first, a promise's `then` or a `setTimeout` with 0 milliseconds?**

<details>
<summary>What a good answer covers</summary>

- All the code that's running now finishes first, up to an empty call stack.
- The promise's callback is a microtask, and the whole microtask queue is emptied next.
- Then the event loop takes one task, such as the timer's callback.
- So the promise comes first, even if the timer was set earlier.
- The 0 is the shortest wait and not a guarantee.

</details>
