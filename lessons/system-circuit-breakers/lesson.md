> A **circuit breaker** is a wrapper around calls to another service that stops them when they keep failing. It returns an error right away, and lets a call through now and then to find out whether the service is back.

A travel site shows the current weather on the page of every hotel. The weather service has been down for an hour. The site has a timeout of one second, as it should, but it learns nothing from it: every visitor waits for a second for a response that isn't going to come. The weather service gets all of those requests as well, while it's trying to recover.

A timeout looks at a single call. A circuit breaker remembers how the last ones went. It's named after the switch in your home that cuts the power when something is wrong, and it has three states:

- **Closed:** calls go through. After a number of failures in a row, the breaker opens.
- **Open:** calls fail immediately, without being sent. After a pause, the breaker becomes half-open.
- **Half-open:** one call goes through as a test. If it works, the breaker closes. If it fails, the breaker opens again.

## One in code

In this simulation, a visitor arrives every second for 100 seconds, and the weather service is down for the first 50. The breaker opens after 3 failures and then pauses for 20 seconds:

```ts
let now = 0; // seconds
let calls = 0;
let timeouts = 0;

function askWeather(): string {
  calls += 1;
  if (now < 50) {
    timeouts += 1;
    throw new Error('Timed out');
  }
  return '21 degrees';
}

function withBreaker(action: () => string, maxFailures: number, pauseSeconds: number) {
  let failures = 0;
  let openUntil = 0;
  return () => {
    if (now < openUntil) throw new Error('The breaker is open');
    try {
      const result = action();
      failures = 0;
      return result;
    } catch (error) {
      failures += 1;
      if (failures >= maxFailures) {
        openUntil = now + pauseSeconds;
        console.log(`Second ${now}: ${failures} failures, open until second ${openUntil}`);
      }
      throw error;
    }
  };
}

const weather = withBreaker(askWeather, 3, 20);
let withoutWeather = 0;
for (now = 0; now < 100; now += 1) {
  try {
    weather();
  } catch {
    withoutWeather += 1;
  }
}

console.log('Calls to the weather service:', calls);
console.log('Visitors who waited for a timeout:', timeouts);
console.log('Visitors who saw no weather:', withoutWeather);
```

```output
Second 2: 3 failures, open until second 22
Second 22: 4 failures, open until second 42
Second 42: 5 failures, open until second 62
Calls to the weather service: 43
Visitors who waited for a timeout: 5
Visitors who saw no weather: 62
```

Without the breaker, 50 visitors would have waited for a timeout. With it, five did, and the weather service had some time without requests.

It has a cost too. The service was back after 50 seconds, and the site noticed after 62. For those 12 seconds, visitors saw no weather although it was available. A shorter pause notices sooner, and lets more visitors wait for a call that fails.

## What to show instead

A breaker only helps if the page can do something useful without the response. Decide what that is for each feature before you need it. Here the page shows the last weather it knows, as long as that isn't older than three hours:

```ts
interface Reading {
  text: string;
  minutesOld: number;
}

function weatherLine(current: string | undefined, lastKnown: Reading | undefined): string {
  if (current) return current;
  if (lastKnown && lastKnown.minutesOld <= 180) {
    return `${lastKnown.text}, ${lastKnown.minutesOld} minutes ago`;
  }
  return 'Weather is unavailable right now';
}

const recent = { text: '19 degrees', minutesOld: 40 };
const old = { text: '4 degrees', minutesOld: 2000 };

console.log('The service responds:', weatherLine('21 degrees', undefined));
console.log('It fails, with a recent reading:', weatherLine(undefined, recent));
console.log('It fails, with an old reading:', weatherLine(undefined, old));
```

```output
The service responds: 21 degrees
It fails, with a recent reading: 19 degrees, 40 minutes ago
It fails, with an old reading: Weather is unavailable right now
```

This is called a **fallback**. Say how old it is, because yesterday's weather that looks like today's is worse than none.

Some features have no fallback. If the payment service is down, you can't pretend that the customer has paid. The breaker still helps, because the customer finds out at once instead of watching a spinner first.

## Limiting the damage

A breaker needs a few failures before it opens, and until then slow calls occupy your workers. So also limit how many requests may wait for one service at the same time. This server has 20 workers, and 30 requests want the weather:

```ts
const workers = 20;

function freeWorkers(requests: number, limit: number): number {
  return workers - Math.min(requests, limit, workers);
}

console.log('Free workers without a limit:', freeWorkers(30, Infinity));
console.log('Free workers with a limit of 5:', freeWorkers(30, 5));
```

```output
Free workers without a limit: 0
Free workers with a limit of 5: 15
```

This pattern is called a **bulkhead**, after the walls in a ship that keep one leak from flooding all of it. With a limit of 5, the weather service can be as slow as it likes, and pages that don't need it aren't affected.

## Trade-offs

- **What counts as a failure.** Timeouts and responses with a status in the 500s do. A 404 is a normal response: that hotel has no weather station nearby. If you count those, a few such hotels switch off the weather for everybody.
- **A number in a row, or a share.** At a thousand calls a second, three failures in a row happen by chance now and then. Services with a lot of traffic often open the breaker at a share, such as half of the last hundred calls.
- **One breaker for each service.** If the weather and the maps share one, a problem with the weather takes away the maps as well.
- **One call as a test.** When the pause is over, let a single request through. If all of them go at once, the service may go down again while it's recovering.
- **Tell somebody.** An open breaker hides the problem so well that nobody may report it. Log each time it opens, and send an alert when it stays open.

**Try it:** change the pause to 5 seconds, and then to 60. How many visitors wait for a timeout, and when does the weather come back?

## Explain it

Answer out loud before you open the points: **what is a circuit breaker, and what does it do that a timeout doesn't?**

<details>
<summary>What a good answer covers</summary>

- A timeout limits how long a single call can take. A circuit breaker remembers how the last calls went, and stops calling a service that keeps failing.
- Closed means that calls go through. Open means that they fail immediately. Half-open means that one call goes through as a test.
- Nobody has to wait for a call that's going to fail, and the service gets fewer requests while it recovers.
- Decide what to show instead, such as the last known value and how old it is. Not every feature has a fallback.
- The cost is that you notice late when the service is back. A shorter pause notices sooner, and lets more people wait for a call that fails.

</details>
