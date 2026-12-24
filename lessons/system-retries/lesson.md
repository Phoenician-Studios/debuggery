> A **timeout** is a limit on how long a caller waits for an answer. A **retry** is sending a request again after it failed.

A train company's website asks another service which platform each train leaves from. That service normally answers in a tenth of a second. This morning it takes ten seconds, and the whole website is down, including the pages that never mention platforms.

A server can only work on so many requests at once. While one waits for an answer, it keeps its place. So the time each request takes decides how many the server can handle.

```ts
const places = 20;
const requestsPerSecond = (secondsEach: number) => places / secondsEach;
console.log('normal day:', requestsPerSecond(0.1));
console.log('platforms are slow:', requestsPerSecond(10));
console.log('give up after half a second:', requestsPerSecond(0.5));
```

```output
normal day: 200
platforms are slow: 2
give up after half a second: 40
```

If the service had been switched off, every call would have failed at once and the site would have shown trains without platforms. Being slow did more damage than being broken.

A timeout turns slow back into broken. Set one on every call that leaves your process, databases included, and check what your library does without one. Some wait forever. Choose it from how long the call really takes: a little above what the slowest one in a hundred needs on a normal day. [Averages and percentiles](/#/lessons/math-percentiles) shows how to find that number.

## Retries multiply

Many failures are over in a moment, so trying again is worth it. The trouble starts when several layers do it. Here a page calls an orders service, which calls a stock service, which calls a database that's struggling. Each one makes three tries.

```ts
let databaseCalls = 0;

function askDatabase(): string {
  databaseCalls += 1;
  throw new Error('too busy');
}

function withThreeTries(action: () => string): string {
  for (let attempt = 1; attempt < 3; attempt += 1) {
    try {
      return action();
    } catch {
      // Try again.
    }
  }
  return action();
}

const stock = () => withThreeTries(askDatabase);
const orders = () => withThreeTries(stock);
const page = () => withThreeTries(orders);

try {
  page();
} catch {
  console.log(`one visitor, ${databaseCalls} database calls`);
}
```

```output
one visitor, 27 database calls
```

The database was too busy, and the answer to that was 27 times the work. This is called a retry storm, and it can keep a system down long after the first problem has gone. Retry in one layer, usually the one closest to the call that failed, and let the others pass the error on.

```experiment
retry-storm
```

## Don't all come back together

When a service restarts, everyone it dropped notices at the same moment. If they all wait one second and try again, they arrive together and knock it over again. This is called a thundering herd. **Exponential backoff** means waiting longer after each failure: 1 second, then 2, then 4. It gives the service more time between the crowds. **Jitter** is adding some luck to each wait, and that's what breaks up the crowd.

This example counts how many of 1,000 clients come back in the busiest tenth of a second. It spreads the luck evenly, so that it prints the same thing every time. Real code would use `Math.random()`.

```ts
const clients = Array.from({ length: 1000 }, (_, index) => index);

function busiestMoment(waitFor: (client: number) => number) {
  const arrivals = new Map<number, number>();
  for (const client of clients) {
    const tenth = Math.floor(waitFor(client) / 100);
    arrivals.set(tenth, (arrivals.get(tenth) ?? 0) + 1);
  }
  return Math.max(...arrivals.values());
}

const luck = (client: number) => client / clients.length;
console.log(
  'everyone waits 1 second:',
  busiestMoment(() => 1000),
);
console.log(
  'up to 1 second:',
  busiestMoment((client) => luck(client) * 1000),
);
console.log(
  'up to 4 seconds:',
  busiestMoment((client) => luck(client) * 4000),
);
```

```output
everyone waits 1 second: 1000
up to 1 second: 100
up to 4 seconds: 25
```

Those clients all get in the next time. A service that can't take the whole crowd turns some of them away, and they have to wait again. Without jitter, longer waits only move the crowd to a later moment, where it's as big as before.

```experiment
retry-waits
```

## What to weigh up

- **Retry only what could go differently.** A timeout, a dropped connection or a 503 might work next time. A 400 means the request itself is wrong, and it will be wrong again. If the answer has a `Retry-After` header, wait that long.
- **A short timeout gives up on calls that would have worked.** A long one holds places that other requests need. Someone looking at a page will wait a second or two. A nightly job can wait a minute.
- **Retries hide problems.** Count them. A service that only works on the second try is already half broken.
- **Set a retry budget.** That's a cap on all retries together. Allowing them for at most one request in ten keeps a bad day from becoming a much worse one.
- **A timeout doesn't mean it didn't happen.** The other side may have done the work and lost only the answer. The next lesson is about that.

**Try it:** let only `stock` make three tries, so `orders` and `page` call the layer below once. How many calls does the database get now, and how many would it get with four layers that all retry?

## Explain it

Answer out loud before you open the points: **a service that you call gets very slow. How do you keep it from taking your site down?**

<details>
<summary>What a good answer covers</summary>

- Set a timeout on every call. Without one, waiting requests use up every place on your server.
- Retry only what could work next time, such as a timeout or a 503, and only in one layer.
- Wait longer after each try, and add a random amount. That's exponential backoff with jitter.
- Limit all retries together with a retry budget, or they become a retry storm.
- A request that timed out may still have worked, so repeating it has to be safe.

</details>
