> A **timeout** is a limit on how long a caller waits for a response. A **retry** sends a request again after it failed.

Every call over a network can fail, or take far longer than usual. If your service sets sensible limits, a short problem elsewhere goes unnoticed. Without them, one slow dependency can take your whole service down. Retries help with the first kind of problem and make the second one worse, so the two have to be designed together.

## Slow is worse than down

A train company's website asks another service which platform each train leaves from. That normally takes a tenth of a second. One morning it takes ten seconds, and the whole website is down, including the pages that don't show any platforms.

The reason is that a server can only work on a limited number of requests at once. This one has 20 workers, and each of them is occupied until its request is finished, even if all it does is wait. So the time that a request takes decides how many the server can handle:

```ts
const workers = 20;
const requestsPerSecond = (secondsEach: number) => workers / secondsEach;

console.log('Normal day, 0.1 s each:', requestsPerSecond(0.1), 'requests per second');
console.log('Platforms are slow, 10 s each:', requestsPerSecond(10), 'requests per second');
console.log('With a timeout of 0.5 s:', requestsPerSecond(0.5), 'requests per second');
```

```output
Normal day, 0.1 s each: 200 requests per second
Platforms are slow, 10 s each: 2 requests per second
With a timeout of 0.5 s: 40 requests per second
```

If the platform service had been switched off, every call would have failed at once, and the site would have shown its trains without platforms. A timeout gives you that behavior back, because it turns a slow call into a failed one.

Set a timeout on every call that leaves your process, databases included. Check what your library does without one, because many wait forever. In JavaScript, `fetch(url, { signal: AbortSignal.timeout(500) })` gives up after half a second.

To choose the limit, measure how long the call takes on a normal day, and decide how many good calls you're willing to give up on. If that's one in a thousand, use the p99.9, which is the time that 99.9% of the calls stay under. [Averages and percentiles](/#/lessons/math-percentiles) shows how to calculate it.

## Retries multiply

Many failures are over within a moment, so it's worth trying again. The trouble starts when several services do that for the same request. Here a page calls an orders service, which calls a stock service, which calls a database that's too busy to answer. Each of them makes up to three attempts:

```ts
let databaseCalls = 0;

function askDatabase(): string {
  databaseCalls += 1;
  throw new Error('Too busy');
}

function withThreeAttempts(action: () => string): string {
  for (let attempt = 1; attempt < 3; attempt += 1) {
    try {
      return action();
    } catch {
      // Try again.
    }
  }
  return action();
}

const stock = () => withThreeAttempts(askDatabase);
const orders = () => withThreeAttempts(stock);
const page = () => withThreeAttempts(orders);

try {
  page();
} catch (error) {
  console.log('The visitor sees:', String(error));
}
console.log('Calls to the database:', databaseCalls);
```

```output
The visitor sees: Error: Too busy
Calls to the database: 27
```

The database was too busy, and the services answered with 27 times the work. This is called a **retry storm**, and it can keep a system down long after the original problem is gone. So retry in one place only, usually in the service that made the failed call, and let the others pass the error on. In this example, that makes 3 calls instead of 27.

Compare the two yourself. Start with every service retrying, and see how the number changes when you add a service or an attempt:

```experiment
retry-storm
```

## Waiting before the next attempt

When a service restarts, all of its clients lose their connection at the same moment. If each of them waits for one second and tries again, they all come back together, and the service goes down again. This is called a **thundering herd**. Two changes prevent it:

- **Exponential backoff** makes each wait longer than the one before: 1 second, then 2, then 4. The service gets more time to recover.
- **Jitter** adds a random part to each wait, so that the clients come back at different moments.

This counts how many of 1,000 clients return in the busiest tenth of a second. The waits are spread evenly here, so that the example prints the same result every time. Real code would use `Math.random()`:

```ts
const clients = Array.from({ length: 1000 }, (_, index) => index);

function busiestMoment(waitFor: (client: number) => number): number {
  const arrivals = new Map<number, number>();
  for (const client of clients) {
    const tenth = Math.floor(waitFor(client) / 100);
    arrivals.set(tenth, (arrivals.get(tenth) ?? 0) + 1);
  }
  return Math.max(...arrivals.values());
}

const upTo = (milliseconds: number) => (client: number) => (client / clients.length) * milliseconds;

console.log(
  'Everyone waits 1 s:',
  busiestMoment(() => 1000),
  'clients at once',
);
console.log('A random wait up to 1 s:', busiestMoment(upTo(1000)), 'clients at once');
console.log('A random wait up to 4 s:', busiestMoment(upTo(4000)), 'clients at once');
```

```output
Everyone waits 1 s: 1000 clients at once
A random wait up to 1 s: 100 clients at once
A random wait up to 4 s: 25 clients at once
```

Backoff without jitter isn't enough. It only moves the crowd to a later moment, where it's as large as before.

In the example, every client gets through on its next attempt. A real service turns some of them away when too many come at once, and those have to wait again. See how long it takes until everybody has a response, with and without jitter:

```experiment
retry-waits
```

## Trade-offs

- **Retry only what could end differently.** A timeout, a dropped connection or a 503 may work the next time. A 400 means that the request itself is wrong, and it will be wrong again. If the response has a `Retry-After` header, wait for as long as it says.
- **How long to wait.** A short timeout gives up on calls that would have worked, and a long one occupies workers that other requests need. It depends on who's waiting: a visitor leaves after a few seconds, while a nightly job can wait for a minute.
- **How many retries in total.** A limit for each request doesn't help when all of them fail. A **retry budget** limits the retries of all requests together. Google, for example, lets a client retry only while retries are less than 10% of its requests.
- **What you can still see.** Retries hide problems, because a call that works at the second attempt looks fine. Count them, so that you notice when a service gets worse.
- **Whether the request has already worked.** After a timeout you can't tell. The other service may have done the work and only the response got lost, so repeating the request has to be safe. That's what [Idempotency](/#/lessons/system-idempotency) is about.

**Try it:** let only `stock` make three attempts, so that `orders` and `page` call the next service once. How many calls does the database get now, and how many would it get from four services that all retry?

## Explain it

Answer out loud before you open the points: **a service that you call gets very slow. How do you keep it from taking your site down?**

<details>
<summary>What a good answer covers</summary>

- Set a timeout on every call. Without one, waiting requests occupy every worker on your server.
- Retry only what could work the next time, such as a timeout or a 503, and only in one service.
- Wait longer after each attempt, and add a random part. That's exponential backoff with jitter.
- Limit all retries together with a retry budget, or they become a retry storm.
- A request that timed out may still have worked, so repeating it has to be safe.

</details>
