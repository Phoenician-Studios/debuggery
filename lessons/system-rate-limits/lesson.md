> A **rate limit** is a cap on how many requests a caller may make in a period of time. Requests above it are refused, usually with the status 429 Too Many Requests.

One customer's script has a bug, and it's asking your API for the same report hundreds of times a second. Nothing has crashed, but every other customer's pages are slow. They did nothing wrong, and they're paying for it.

With a rate limit for each caller, the script is refused after its share, and the others don't notice. Refusing a request costs next to nothing.

## The token bucket

Think of a bucket that holds ten tokens and gets two new ones every second. Each request takes a token. When the bucket is empty, the answer is no. There's no need for a timer to fill it, because you can work out how many tokens have arrived since last time.

```ts
let now = 0; // seconds, moved by hand

function createBucket(size: number, perSecond: number) {
  let tokens = size;
  let lastSeen = now;
  return function take() {
    tokens = Math.min(size, tokens + (now - lastSeen) * perSecond);
    lastSeen = now;
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  };
}

const take = createBucket(10, 2);
const allowedOutOf = (requests: number) =>
  Array.from({ length: requests }, take).filter(Boolean).length;

console.log(`at ${now}s: ${allowedOutOf(15)} of 15`);
now = 3;
console.log(`at ${now}s: ${allowedOutOf(15)} of 15`);
now = 60;
console.log(`at ${now}s: ${allowedOutOf(15)} of 15`);
```

```output
at 0s: 10 of 15
at 3s: 6 of 15
at 60s: 10 of 15
```

The two numbers do different jobs. The refill rate is what a caller gets in the long run. The size is how big a burst you'll put up with. Opening a dashboard can fire off eight requests in one go, and a person who does that isn't abusing anything.

A quiet minute doesn't earn more than a full bucket. Without `Math.min`, someone could stay away all night and arrive in the morning with thousands of tokens.

## Other ways to count

A **token bucket** is one of a few common algorithms. The simplest is a **fixed window**: keep one number for each caller, and set it back to zero when a new minute starts on the clock. It's cheap, but it has a weak spot. A caller can use up the whole limit in the last second of one minute, and all of it again in the first second of the next.

A **sliding window log** has no such edge. It keeps the time of every request and counts the ones from the last 60 seconds. That's exact, and it costs memory for every request. A **sliding window counter** comes close with only two numbers: it adds the count of this minute to a share of the count of the last one. It assumes that last minute's requests were evenly spread, so it's an estimate.

```experiment
rate-limits
```

A token bucket limits the average and not each single minute. Someone who empties it can still use the tokens that arrive afterwards. In any one minute, that's up to the bucket's size plus a minute of refills. If that's too much, make the bucket smaller than the limit.

## More than one server

That bucket lives in one server's memory. Put four servers behind a load balancer and each one has its own.

```ts
const limit = 100;
const servers = [0, 0, 0, 0];
let allowed = 0;

for (let request = 0; request < 1000; request += 1) {
  const server = request % servers.length;
  const used = servers[server] ?? 0;
  if (used < limit) {
    servers[server] = used + 1;
    allowed += 1;
  }
}
console.log(`the limit is ${limit}, and ${allowed} got through`);
```

```output
the limit is 100, and 400 got through
```

You could give each server a quarter of the limit, which goes wrong when one caller's requests mostly land on the same server. You could keep the count in a shared store such as Redis, which is exact and adds a network call to every request. Or you could accept being roughly right. If the limit is there to stop a runaway script, 400 instead of 100 still stops it. If people pay for exactly 100, it isn't good enough.

## When everyone behaves

A limit for each caller doesn't protect you from having too many callers. If 2,000 customers each stay under 10 requests a second, that's still up to 20,000 a second.

So a server also needs a limit of its own: how many requests it works on at once, whoever sent them. Past that it turns work away quickly, which is called load shedding. It feels wrong to refuse a request you might have managed. But a server that accepts everything gets slower for everyone, until people give up on answers it's still working on.

## What to weigh up

- **Who counts as one caller?** An account or an API key is best. A whole office can share one IP address, and an attacker can have thousands. Before sign-in, though, the address may be all you have.
- **What if the shared count can't be reached?** Letting everyone through keeps the site up and leaves it unprotected. Refusing everyone does the opposite. For a page of reports, let them through. For guesses at a password, don't.
- **Say when to come back.** Send `Retry-After` with the 429. A client that knows will wait, and one that doesn't will keep trying.
- **Do all requests cost the same?** A search across ten years of data isn't one name lookup. Let the expensive ones take more tokens.
- **Watch before you enforce.** Log what the limit would have refused for a week first. You'll often find a good customer in there.

**Try it:** make the bucket hold 3 tokens and refill at 10 a second. Who would like that better, and who would it annoy?
