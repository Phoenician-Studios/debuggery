> A **percentile** is the value that a given share of the measurements don't go above. If the 95th percentile of a page's load time (p95) is 2 seconds, 95% of the requests took 2 seconds or less.

Teams measure response times to find out how their users experience the product, and the first number that most people reach for is the average. An average can look fine while some of your users wait for seconds. Percentiles show both the usual case and the bad one, which is why monitoring tools and service agreements use them.

## What an average hides

A dashboard says that a page takes 261 ms on average, while customers complain that it takes seconds. Here are twenty requests to that page:

```ts
const times = [88, 92, 85, 90, 95, 87, 91, 89, 93, 86, 1500, 90, 94, 88, 91, 89, 92, 87, 93, 2100];

const total = times.reduce((sum, time) => sum + time, 0);
const nearAverage = times.filter((time) => time > 200 && time < 300);

console.log(`Average: ${Math.round(total / times.length)} ms`);
console.log(`Requests between 200 and 300 ms: ${nearAverage.length}`);
```

```output
Average: 261 ms
Requests between 200 and 300 ms: 0
```

Nobody waited anywhere near 261 ms. Eighteen requests took about 90 ms, and two took far longer. An average adds everything up and shares it out equally, so it describes a request that never happened.

## Percentiles

To find a percentile, put the times in order and ask which one a certain share of the requests stays at or under. The p50 is the one in the middle, also called the **median**:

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

The p50 describes a typical visit, and the p95 and p99 describe how bad it gets. Tools differ a little in how they choose a value between two requests, so expect small differences between them.

A p99 sounds like a rare case until you multiply. With two million requests a day, the slowest 1% is 20,000 requests.

## Combining several servers

One server handled 1,000 requests at 100 ms on average, and another handled 10 at 1,000 ms. The average for both isn't the average of the two averages:

```ts
const servers = [
  { requests: 1000, average: 100 },
  { requests: 10, average: 1000 },
];

const averageOfAverages = (100 + 1000) / 2;
const totalTime = servers.reduce((sum, { requests, average }) => sum + requests * average, 0);
const totalRequests = servers.reduce((sum, { requests }) => sum + requests, 0);

console.log(`Average of the averages: ${averageOfAverages} ms`);
console.log(`Average of all requests: ${Math.round(totalTime / totalRequests)} ms`);
```

```output
Average of the averages: 550 ms
Average of all requests: 109 ms
```

The first number treats ten requests as if they mattered as much as a thousand. Multiplying each average by its number of requests gives back the total time, and dividing that by the number of all requests gives the real average.

With percentiles, there's no such calculation. You can't combine the p95 of two servers, because the two numbers don't say how the other requests were distributed. You need the times themselves, or a count of how many fell into each range. That's why monitoring tools store **histograms**, which are such counts.

## Which one to use

Use an average when the total matters, as with cost or load: the average time multiplied by the number of requests tells you how busy the server is. Use percentiles when each measurement is somebody who is waiting.

**Try it:** in the second example, change the two slow requests to 5000. Before you run it, decide which of the four lines will change.
