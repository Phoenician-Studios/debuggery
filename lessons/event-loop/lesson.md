> The **event loop** is the mechanism that lets JavaScript handle many things on one thread. It takes the next job from a queue, runs it to the end, and then takes the next one.

This one mechanism explains several things that look unrelated: why a page freezes during a long calculation, why a timer comes late, and why the lines of a program sometimes print in an order that you didn't expect.

When something finishes later, such as a timer or a request, its callback is put into a queue. It runs only after the code that's running now has finished and the call stack is empty. Such a callback is called a **job**, and jobs wait in one of two queues:

- The **task queue** holds the callbacks of timers, clicks and network events. Many people call it the macrotask queue.
- The **microtask queue** holds what comes after an `await` or in a `.then`. It's emptied completely before the next task gets its turn.

The numbers in this example show the order in which the lines are printed:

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

The whole script runs before either queue gets a turn. Then the two microtasks run, in the order in which they were added. The timer comes last, although it was set first and asked for 0 milliseconds. That number is the shortest time it will wait, and it can always be more.

"inside work" was printed before "end of the script", because an async function runs like any other until its first `await`.

```walkthrough
event-loop
```

## Nothing else runs while your code does

If a function takes 300 milliseconds, the page can't react to a click for 300 milliseconds. It doesn't help to make the function `async`, because the work still happens on the same thread. Here, a timer is set for 10 milliseconds, and then a loop keeps the thread busy for 60:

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

If long work has to stay on the thread, split it into pieces, and let the event loop run other tasks between them. How you wait between the pieces matters. An `await` on a promise that has already finished only goes to the microtask queue, and that's emptied before any task gets a turn.

This program adds up a list in two pieces while a click is waiting. It tries both ways of taking a break:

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

With the finished promise, the click had to wait for all of the work. With a timer in between, it was handled after the first piece.

For really heavy work, use a **Web Worker**. It runs on a thread of its own with its own event loop, so the page stays responsive however long the work takes. This site runs your code in one.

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
