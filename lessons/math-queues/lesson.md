> **Utilization** is the share of the time that a server is busy. As it gets close to 100%, requests spend more and more time waiting in line, even though the work itself takes no longer.

A server spends 10 ms on a request on average. Many are quicker, and a few take much longer. At lunchtime it's busy half of the time and answers in about 20 ms. By evening there's 1.9 times as much traffic, it's busy 95% of the time, and answers take 200 ms. Nothing broke. Nearly all of that is waiting in line.

## Where the line comes from

If a request arrived exactly every 11 ms, a server that needs 10 ms would never have a line. Real requests come in bunches. This example gives the same server the same number of requests in two ways: evenly spaced, and at random moments. To show what the bunching does by itself, every request here takes exactly 10 ms.

```ts
let seed = 7;
function random(): number {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function averageWait(nextGap: () => number): number {
  let now = 0;
  let freeAt = 0;
  let waited = 0;
  const requests = 200_000;
  for (let i = 0; i < requests; i += 1) {
    now += nextGap();
    const start = Math.max(now, freeAt);
    waited += start - now;
    freeAt = start + 10;
  }
  return waited / requests;
}

console.log(averageWait(() => 11).toFixed(1));
console.log(averageWait(() => -Math.log(random()) * 11).toFixed(1));
```

```output
0.0
49.9
```

The server is busy 91% of the time in both cases. With even spacing nobody waits. With random arrivals the average wait is several times longer than the work itself, because time the server spent idle in a quiet moment can't be saved up for the next rush.

`-Math.log(random()) * 11` is a common way to draw a random gap that averages 11 ms. It gives many short gaps and a few long ones, much like visitors who don't know about each other.

## The curve

In the example every request took the same time. On a real server some take longer than others, and one slow request holds up everybody behind it. If the work times vary at random the way the gaps did, there's a simple formula for the average time from arriving to being done: the time the work takes, divided by the share of time the server is free.

```ts
const averageTime = (work: number, busy: number) => work / (1 - busy);
for (const busy of [0.5, 0.8, 0.9, 0.95, 0.99]) {
  console.log(`${busy * 100}% busy: ${averageTime(10, busy).toFixed(0)} ms`);
}
```

```output
50% busy: 20 ms
80% busy: 50 ms
90% busy: 100 ms
95% busy: 200 ms
99% busy: 1000 ms
```

From 50% to 80% busy costs you 30 ms. From 95% to 99% costs 800 ms. Each time the free share halves, the time doubles.

The formula assumes one server, with random arrivals and work times that vary in that same way. When every request takes exactly the same time, the wait is half as long, which is why the first example measured about 50 ms at 91% busy and not 100. Your numbers will differ, but the shape won't: flat for a long while, then very steep. That's why many teams add servers at 60 or 70% and don't wait for 95%.

## A second server

At 90% busy, adding a second server and sharing the traffic equally leaves each one 45% busy.

```ts
const averageTime = (work: number, busy: number) => work / (1 - busy);
console.log(averageTime(10, 0.9).toFixed(0));
console.log(averageTime(10, 0.45).toFixed(0));
```

```output
100
18
```

Twice the servers made it more than five times as fast. It works in the other direction too. Lose one of two servers that are each 60% busy, and the one that's left would have to be 120% busy. Then the line grows for as long as the traffic lasts. [Message queues](/#/lessons/system-queues) covers what to do with a backlog like that.

## How many at once

One more rule works for averages, whatever pattern the requests arrive in. The average number of requests in progress is the average number arriving per second, multiplied by the average seconds each one stays. It holds as long as the server keeps up with the traffic, and it's called Little's law.

```ts
const inProgress = (perSecond: number, seconds: number) => perSecond * seconds;
console.log(inProgress(200, 0.05));
console.log(inProgress(200, 2));
```

```output
10
400
```

At 200 requests a second, 50 ms each means about 10 in progress. If the database slows down and each takes 2 seconds, it's 400, with exactly the same traffic. A pool of 50 connections that looked generous is suddenly far too small. These are averages, and a burst goes above them, so a pool needs room to spare even on a good day. If callers give up and try again, there's even more to do, which is where [Timeouts and retries](/#/lessons/system-retries) picks up.

**Try it:** in the second example, find how busy the server can get before the average time passes 50 ms.
