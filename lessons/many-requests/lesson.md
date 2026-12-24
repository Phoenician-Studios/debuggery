> **Concurrency** is having several operations in progress at the same time. A **concurrency limit** caps how many, so that a large batch of requests doesn't overwhelm the server that has to answer them.

`Promise.all` starts everything together. That's perfect for three requests, and unkind for three thousand: the server may refuse you, and one failure throws away all the answers.

## Keep what worked

`Promise.all` gives up at the first error. `Promise.allSettled` waits for every one, and tells you how each of them went.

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

A promise is fulfilled when it worked and rejected when it failed. Use `allSettled` when some answers are better than none. When you need all of them, `Promise.all` is right. It doesn't stop the others when one fails, though. They carry on, and nobody reads what they say.

## A few at a time

This comes up at work and in interviews. Start a fixed number of workers. Each takes the next item from a shared list until none are left. This is called a **worker pool**.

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

`items.entries()` is an iterator: it hands out the items one by one and remembers where it is. All workers loop over the same one, so no item is taken twice. That's safe without a lock because nothing else runs between two `await`s. Each result goes back to its own index, since a later item may finish first.

## Stop waiting

A promise can't be cancelled from outside. What you can do is hand the work an `AbortSignal` and let it stop itself. `fetch` accepts one, and rejects as soon as it's aborted.

```ts
function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(resolve, ms);
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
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

- `AbortSignal.timeout(5000)` aborts by itself after five seconds. `fetch` has no time limit of its own, so give it one: `fetch(url, { signal: AbortSignal.timeout(5000) })`.
- `AbortSignal.any([a, b])` aborts when either does, for "the user left, or it took too long".
- Cancelling stops you from waiting. The server may have done the work already, so don't take it as an undo.
