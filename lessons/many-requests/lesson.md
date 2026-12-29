> **Concurrency** is the ability of a program to have several operations in progress at the same time. A **concurrency limit** is the maximum number that may be in progress at once, so that a large batch of requests doesn't overwhelm the server that has to handle them.

`Promise.all` starts everything at once, and that's fine for three requests. With three thousand, the server may refuse most of them, and a single failure makes you lose all the results. This lesson covers what you need in between: keeping the results that arrived, limiting how many requests run at a time, and giving up on one that takes too long.

## Keep what worked

`Promise.all` rejects at the first error. `Promise.allSettled` waits for every promise and tells you how each of them ended. Here, a program asks three shops for a price, and one of them is closed:

```ts
async function fetchPrice(shop: string): Promise<number> {
  if (shop === 'south') throw new Error('south is closed');
  return shop.length;
}

const shops = ['north', 'south', 'riverside'];
const results = await Promise.allSettled(shops.map(fetchPrice));

const prices = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
const problems = results.filter((r) => r.status === 'rejected').map((r) => String(r.reason));
console.log(prices);
console.log(problems);
```

```output
[ 5, 9 ]
[ 'Error: south is closed' ]
```

A promise is **fulfilled** when the work succeeded, and **rejected** when it failed.

Use `allSettled` when some results are better than none. When you need all of them, `Promise.all` is right. It doesn't stop the other requests when one fails, though. They carry on, and their results are ignored.

## A few at a time

A photo app has to resize five photos, and wants to work on two at a time. This comes up at work and in interviews, and the solution is a **worker pool**. You start a fixed number of workers, and each of them takes the next item from a shared list until none are left:

```ts
async function mapWithLimit<Item, Result>(
  items: readonly Item[],
  limit: number,
  run: (item: Item) => Promise<Result>,
): Promise<Result[]> {
  const results: Result[] = [];
  const queue = items.entries();

  async function worker() {
    for (const [index, item] of queue) results[index] = await run(item);
  }

  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

let busy = 0;
let mostBusy = 0;
const resize = async (photo: string) => {
  busy += 1;
  mostBusy = Math.max(mostBusy, busy);
  await new Promise((resolve) => setTimeout(resolve, 5));
  busy -= 1;
  return `${photo}.small`;
};

console.log(await mapWithLimit(['a', 'b', 'c', 'd', 'e'], 2, resize));
console.log(`never more than ${mostBusy} at once`);
```

```output
[ 'a.small', 'b.small', 'c.small', 'd.small', 'e.small' ]
never more than 2 at once
```

`items.entries()` is an iterator, which hands out the items one by one and remembers where it is. All workers loop over the same iterator, so no item is taken twice. You don't need a lock for that, because in JavaScript nothing else runs between two `await`s.

Each result is stored at the index of its item, since a later item may finish first.

## Stop waiting

A promise can't be canceled from outside. What you can do is pass the work an `AbortSignal`, and let it stop itself. `fetch` accepts one, and rejects as soon as the signal is aborted. This example does the same for a timer that would take ten seconds:

```ts
function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve();
    }, ms);
    signal.addEventListener('abort', stop, { once: true });
  });
}

const controller = new AbortController();
const loading = wait(10_000, controller.signal);
controller.abort(new Error('The user left the page'));

try {
  await loading;
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}
```

```output
The user left the page
```

If the timer finishes first, `wait` removes its listener. Without that, a signal that lives as long as the page would collect one listener for every call, which is a [memory leak](/lessons/memory-leaks).

Two helpers save you from creating controllers by hand:

- `AbortSignal.timeout(5000)` aborts by itself after five seconds. `fetch` has no time limit of its own that you can rely on, so give it one: `fetch(url, { signal: AbortSignal.timeout(5000) })`.
- `AbortSignal.any([a, b])` aborts as soon as either signal does, for example when the user leaves or when it takes too long.

Canceling only stops you from waiting. The server may already have done the work, so don't rely on it to undo anything.
