> **Utilization** is the share of the time that a server is busy. As it gets close to 100%, requests spend more and more time waiting in line, although the work itself takes no longer than before.

A service that has always been fast can become ten times slower within a day, without a new release and without anything breaking. All it takes is more traffic on a server that was already busy most of the time. If you know how waiting time grows, you can add capacity before that happens, and you don't waste a day looking for a bug that isn't there.

As an example, take a server that spends 10 ms on an average request. At noon it's busy half of the time and responds in about 20 ms. In the evening there's almost twice as much traffic. The server is now busy 95% of the time, and a response takes 200 ms. Nearly all of that is waiting.

## Where the line comes from

If a request arrived exactly every 11 ms, a server that needs 10 ms for each would never have a line. Real requests arrive in bunches. This simulation sends the same server the same number of requests in two ways, evenly spaced and at random moments. Every request takes exactly 10 ms here, so that you see what the arrivals do by themselves:

```ts
let seed = 7;
function random(): number {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function averageWait(nextGap: () => number): string {
  const requests = 200_000;
  let now = 0;
  let freeAt = 0;
  let waited = 0;
  for (let i = 0; i < requests; i += 1) {
    now += nextGap();
    const start = Math.max(now, freeAt);
    waited += start - now;
    freeAt = start + 10;
  }
  return `${(waited / requests).toFixed(1)} ms`;
}

const everyElevenMs = () => 11;
const elevenMsOnAverage = () => -Math.log(random()) * 11;

console.log('Average wait, evenly spaced:', averageWait(everyElevenMs));
console.log('Average wait, at random moments:', averageWait(elevenMsOnAverage));
```

```output
Average wait, evenly spaced: 0.0 ms
Average wait, at random moments: 49.9 ms
```

The server is busy 91% of the time in both cases. When the requests are evenly spaced, nobody waits. When they arrive at random, the average wait is five times as long as the work. A server that has nothing to do for a moment can't save that time for the next rush.

`-Math.log(random()) * 11` is the standard way to draw a random gap that's 11 ms on average, from what statistics calls the **exponential distribution**. It produces many short gaps and a few long ones, as you get from visitors who don't know about each other.

## The curve

Real requests don't all take the same time either, and a slow one holds up everybody behind it. If the work varies at random in the same way as the gaps, there's a simple formula for the average time from the arrival of a request to its response. Divide the time that the work takes by the share of the time that the server is free:

```ts
const averageTime = (work: number, busy: number) => work / (1 - busy);

for (const busy of [0.5, 0.7, 0.8, 0.9, 0.95, 0.99]) {
  console.log(`${busy * 100}% busy: ${averageTime(10, busy).toFixed(0)} ms`);
}
```

```output
50% busy: 20 ms
70% busy: 33 ms
80% busy: 50 ms
90% busy: 100 ms
95% busy: 200 ms
99% busy: 1000 ms
```

Going from 50% to 80% busy costs 30 ms, and going from 95% to 99% costs 800 ms. Each time the free share halves, the time doubles.

The formula describes a single server with one line, which queueing theory calls **M/M/1**. Your numbers will be different. When every request takes the same time, for example, the wait is only half as long, which is why the simulation measured 50 ms at 91% and not 100. What stays the same is the shape: flat for a long time, and then very steep. So decide which response time you can accept, and read off the curve how busy a server may get. If the limit in this example is 50 ms, that's 80%.

## Adding and losing a server

At 90% busy, you add a second server and share the traffic equally, so that each of them is busy 45% of the time:

```ts
const averageTime = (work: number, busy: number) => work / (1 - busy);

console.log(`One server, 90% busy: ${averageTime(10, 0.9).toFixed(0)} ms`);
console.log(`Two servers, each 45% busy: ${averageTime(10, 0.45).toFixed(0)} ms`);
```

```output
One server, 90% busy: 100 ms
Two servers, each 45% busy: 18 ms
```

Twice as many servers made the service more than five times as fast. It works in the other direction as well. When a server fails, the others share its traffic, and how much that adds depends on how many are left:

```ts
const afterLosingOne = (servers: number, busy: number) => (busy * servers) / (servers - 1);

for (const servers of [2, 3, 10]) {
  const busy = `${(afterLosingOne(servers, 0.7) * 100).toFixed(0)}%`;
  console.log(`${servers} servers, each 70% busy. After one fails: ${busy}`);
}
```

```output
2 servers, each 70% busy. After one fails: 140%
3 servers, each 70% busy. After one fails: 105%
10 servers, each 70% busy. After one fails: 78%
```

A server can't be busy more than 100% of the time. With two or three servers, the line therefore grows for as long as the traffic stays that high, while ten of them would hardly notice. So check the limit that you read off the curve a second time, with one server gone. [Message queues](/lessons/system-queues) covers what to do with a backlog that has already built up.

## How many at once

**Little's law** tells you how many requests a server is working on or keeping in line at a given moment. Multiply the number that arrive per second by the number of seconds that each one stays. It works for any pattern of arrivals, as long as the server keeps up with the traffic:

```ts
const inProgress = (perSecond: number, seconds: number) => perSecond * seconds;

console.log('200 a second, 50 ms each:', inProgress(200, 0.05), 'in progress');
console.log('200 a second, 2 s each:', inProgress(200, 2), 'in progress');
```

```output
200 a second, 50 ms each: 10 in progress
200 a second, 2 s each: 400 in progress
```

This is how you choose the size of a connection pool. If each request holds a connection the whole time and 10 are in progress on average, a pool of 50 leaves plenty of room for a burst. When the database slows down and each request takes 2 seconds, the same traffic needs 400 connections, and most requests wait for one. If the callers then give up and try again, they add even more work. [Timeouts and retries](/lessons/system-retries) explains how to prevent that.

**Try it:** in the second example, find out how busy the server can get before the average time goes above 40 ms.
