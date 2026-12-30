> A **rate limit** is a maximum number of requests that a caller may send in a period of time. An HTTP API refuses the requests above it with the status 429 Too Many Requests.

One customer's script has a bug and asks your API for the same report hundreds of times a second. Nothing crashes, but the pages of all the other customers get slow, although they did nothing wrong. With a limit for each caller, the script is refused after its share, and nobody else notices. Refusing a request takes far less work than handling it.

The difficult parts are choosing how to count, and counting correctly once there's more than one server.

## The token bucket

Many APIs use a **token bucket**. Imagine that every caller has a bucket that holds ten tokens and gets two new ones every second. Each request takes a token. When the bucket is empty, the request is refused. You don't need a timer to fill it, because you can calculate how many tokens have arrived since the last request:

```ts
let now = 0; // seconds

function createBucket(size: number, perSecond: number): () => boolean {
  let tokens = size;
  let lastRequest = now;
  return () => {
    tokens = Math.min(size, tokens + (now - lastRequest) * perSecond);
    lastRequest = now;
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  };
}

const isAllowed = createBucket(10, 2);
for (now of [0, 3, 60]) {
  const allowed = Array.from({ length: 15 }, isAllowed).filter(Boolean).length;
  console.log(`Second ${now}: 15 requests, ${allowed} allowed`);
}
```

```output
Second 0: 15 requests, 10 allowed
Second 3: 15 requests, 6 allowed
Second 60: 15 requests, 10 allowed
```

The two numbers have different jobs. The refill rate decides what a caller gets in the long run. The size decides how large a burst you accept, and you should accept some: opening a dashboard can send eight requests at once, and there's nothing wrong with that.

At second 60, a whole minute has passed, and the bucket still holds no more than ten. Without `Math.min`, a caller who stays away for a night could return with thousands of tokens.

## Other ways to count

- **Fixed window:** keep one number for each caller, and set it back to zero when a new minute starts on the clock. It's cheap, and it has a weak spot. A caller can use the whole limit in the last second of one minute, and all of it again in the first second of the next.
- **Sliding window log:** keep the time of every request, and count those from the last 60 seconds. It's exact, and needs memory for every request.
- **Sliding window counter:** keep two numbers, one for this minute and one for the last. It counts this minute's requests plus a part of last minute's, as if those had been evenly spread. The result is an estimate, and it needs hardly any memory.

A caller sends two bursts in this experiment. Move the second one closer to the first, and compare how many requests each way of counting lets through:

```experiment
rate-limits
```

A token bucket limits the average, and a single minute can go above it. A caller who empties the bucket still gets the tokens that arrive afterward, so one minute can contain the size of the bucket plus a minute of refills. If that's too much for you, make the bucket smaller.

## More than one server

The bucket above is in the memory of one server. With four servers behind a load balancer, each has a count of its own. This is what a limit of 100 does when a caller sends 1,000 requests:

```ts
const limit = 100;
const requests = 1_000;

function allowedWith(counts: number[]): number {
  let allowed = 0;
  for (let request = 0; request < requests; request += 1) {
    const server = request % counts.length;
    const used = counts[server] ?? 0;
    if (used >= limit) continue;
    counts[server] = used + 1;
    allowed += 1;
  }
  return allowed;
}

console.log('A count in each of four servers:', allowedWith([0, 0, 0, 0]), 'allowed');
console.log('One shared count:', allowedWith([0]), 'allowed');
```

```output
A count in each of four servers: 400 allowed
One shared count: 100 allowed
```

There are three ways to deal with it:

- **Keep the count in a shared store**, such as Redis. It's exact, and it adds a call over the network to every request.
- **Give each server a quarter of the limit.** That needs no store. It refuses too early when most of a caller's requests happen to reach the same server.
- **Accept that it isn't exact.** If the limit is there to stop a broken script, 400 stops it as well as 100. If customers pay for 100, it isn't good enough.

## Too many callers

A limit for each caller doesn't protect you from too many callers. If 2,000 customers each stay below 10 requests a second, that's still up to 20,000 a second.

So a server also needs a limit of its own, for the number of requests that it works on at the same time, whoever sent them. When it reaches that limit, it refuses new work immediately, which is called **load shedding**. Refusing a request that you might have managed feels wrong. But a server that accepts everything gets slower for everybody, until it's working on responses that nobody is waiting for anymore.

## Trade-offs

- **Who counts as one caller.** An account or an API key is best. A whole office can share one IP address, and an attacker can have thousands of them. Before somebody signs in, the address may be all you have.
- **What happens when the shared count isn't available.** If you let everybody through, the site stays up without protection. If you refuse everybody, it's protected and down. For reports, let them through. For attempts to guess a password, don't.
- **Whether all requests cost the same.** A search through ten years of data takes more work than looking up a name. Let expensive requests take several tokens.
- **What you tell the caller.** Send a `Retry-After` header with the 429. A client that knows when to come back can wait, and one that doesn't keeps trying.
- **When to switch it on.** For the first week, only log what the limit would have refused. You may find a good customer among them.

**Try it:** let the bucket hold 3 tokens, and refill it with 10 a second. Which callers would like that better, and which wouldn't?
