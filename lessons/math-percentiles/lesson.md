> A **percentile** is the value that a given share of the measurements don't go above. If the 95th percentile of a page's load time (p95) is 2 seconds, 95% of the requests took 2 seconds or less.

The dashboard says a page takes 261 ms on average, and support keeps hearing that it takes seconds. Both are right. Here are twenty requests to that page.

```ts
const times = [88, 92, 85, 90, 95, 87, 91, 89, 93, 86, 1500, 90, 94, 88, 91, 89, 92, 87, 93, 2100];
const total = times.reduce((sum, time) => sum + time, 0);
console.log(Math.round(total / times.length));
console.log(times.filter((time) => time > 200 && time < 300).length);
```

```output
261
0
```

Nobody waited anywhere near 261 ms. Eighteen people waited about 90 ms and two waited far longer. An average adds everything up and shares it out equally, so a few very slow requests get spread over everyone and disappear.

## Percentiles

Put the times in order, and ask how long you have to wait until a certain share of the requests is done. The 95th percentile, or p95, is the time that 95% of requests stay at or under. The p50 is the middle one, also called the median.

```ts
const times = [88, 92, 85, 90, 95, 87, 91, 89, 93, 86, 1500, 90, 94, 88, 91, 89, 92, 87, 93, 2100];

function percentile(values: number[], percent: number) {
  const ordered = values.toSorted((a, b) => a - b);
  const position = Math.ceil((percent * ordered.length) / 100);
  return ordered[position - 1];
}

for (const percent of [50, 90, 95, 99]) {
  console.log(`p${percent}: ${percentile(times, percent)} ms`);
}
```

```output
p50: 90 ms
p90: 95 ms
p95: 1500 ms
p99: 2100 ms
```

Now both stories show up. The p50 tells you what a typical visit is like, and the p95 and p99 tell you how bad it gets. Tools differ a little in how they pick a value between two requests, so expect small differences between them.

A p99 sounds rare until you multiply. With two million requests a day, the slowest 1% is 20,000 requests.

## Don't average the averages

One server handled 1,000 requests at 100 ms on average. Another handled 10 at 1,000 ms. What's the average for both?

```ts
const servers = [
  { requests: 1000, average: 100 },
  { requests: 10, average: 1000 },
];
const tempting = (100 + 1000) / 2;
const totalTime = servers.reduce((sum, { requests, average }) => sum + requests * average, 0);
const totalRequests = servers.reduce((sum, { requests }) => sum + requests, 0);
console.log(tempting);
console.log(Math.round(totalTime / totalRequests));
```

```output
550
109
```

The first number treats ten requests as if they mattered as much as a thousand. Multiplying each average by its number of requests gives back the total time, and dividing that by all the requests gives the real average.

Percentiles are worse, because there's no way to combine two p95s at all. You need the times themselves, or a count of how many fell into each range. That's why monitoring tools store histograms.

## Which one to use

Use an average when the total is what matters, such as cost or load: average time multiplied by requests tells you how busy the server is. Use percentiles when each one is somebody waiting.

**Try it:** in the second example, change the two slow requests to 5000. Before you run it, decide which of the four lines will change.
