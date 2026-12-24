> A **circuit breaker** is code that stops calling a service that keeps failing. It answers with an error straight away, and lets a call through now and then to see if the service is back.

A travel site shows today's weather on every hotel's page. The weather service has been down for an hour. The site does the right thing and gives up after a second, but it does that for every visitor. Everyone waits a second for something the site could have known wouldn't come.

A timeout looks at one call. A circuit breaker remembers how the last few went. While calls go through, it's closed. After several failures in a row it opens: calls fail straight away, without being sent. After a rest it's half-open, and lets one call through to see if things are better. The name comes from the switch in your home that cuts the power when something is wrong.

```ts
let now = 0; // seconds, moved by hand
let calls = 0;
let timeouts = 0;
function weather() {
  calls += 1;
  if (now < 50) {
    timeouts += 1;
    throw new Error('timed out');
  }
  return '21 degrees';
}

function withBreaker(action: () => string, limit: number, restSeconds: number) {
  let failures = 0;
  let restUntil = 0;
  return () => {
    if (now < restUntil) throw new Error('not asking');
    try {
      const answer = action();
      failures = 0;
      return answer;
    } catch (error) {
      failures += 1;
      if (failures >= limit) {
        restUntil = now + restSeconds;
        console.log(`${now}s: failed ${failures} times, resting until ${restUntil}s`);
      }
      throw error;
    }
  };
}

const carefulWeather = withBreaker(weather, 3, 20);
let withoutWeather = 0;
for (now = 0; now < 100; now += 1) {
  try {
    carefulWeather();
  } catch {
    withoutWeather += 1;
  }
}
console.log(`100 visitors, ${withoutWeather} pages without weather`);
console.log(`${calls} calls, and ${timeouts} of them timed out`);
```

```output
2s: failed 3 times, resting until 22s
22s: failed 4 times, resting until 42s
42s: failed 5 times, resting until 62s
100 visitors, 62 pages without weather
43 calls, and 5 of them timed out
```

Without the breaker, 50 visitors would have waited for a timeout. With it, five did. The weather service also got a rest, which is often what a struggling service needs most.

Look at the other side of the bargain too. The service was back after 50 seconds, and the site noticed at 62. For those 12 seconds, visitors went without weather that was there. A shorter rest finds out sooner and makes more people wait for a failure.

## What to show instead

A breaker only pays off if the page can do something useful without the answer. Decide that before the bad day, one feature at a time.

```ts
interface Reading {
  text: string;
  minutesOld: number;
}

function weatherLine(live: string | undefined, lastKnown: Reading | undefined) {
  if (live) return live;
  if (lastKnown && lastKnown.minutesOld <= 180) {
    return `${lastKnown.text}, ${lastKnown.minutesOld} minutes ago`;
  }
  return 'Weather is unavailable right now';
}

console.log(weatherLine('21 degrees', undefined));
console.log(weatherLine(undefined, { text: '19 degrees', minutesOld: 40 }));
console.log(weatherLine(undefined, { text: '4 degrees', minutesOld: 2000 }));
```

```output
21 degrees
19 degrees, 40 minutes ago
Weather is unavailable right now
```

Say how old it is, or that it's missing. Weather from yesterday that looks like today's is worse than none.

Some things have no stand-in. If the payment service is down, you can't pretend. The breaker still helps, because the buyer hears at once that paying isn't possible, and doesn't stare at a spinner first.

## Keeping one slow part in its corner

A breaker needs a few failures before it reacts, and until then slow calls pile up. A second guard limits how many requests may wait for one service at the same time.

```ts
const places = 20;

function placesLeft(waitingForWeather: number, limit: number) {
  const taken = Math.min(waitingForWeather, limit, places);
  return places - taken;
}

console.log('no limit:', placesLeft(30, Infinity), 'places left for everyone else');
console.log('at most 5:', placesLeft(30, 5), 'places left for everyone else');
```

```output
no limit: 0 places left for everyone else
at most 5: 15 places left for everyone else
```

This is called a bulkhead, after the walls inside a ship that keep one leak from flooding all of it. With a limit of 5, the weather can be as slow as it likes, and the pages that don't need it never notice.

## What to weigh up

- **What counts as a failure?** Timeouts and 500s do. A 404 is an answer: that hotel has no weather station. Count those, and a few odd hotels switch off the weather for everyone.
- **Three in a row, or a share?** At a thousand calls a second, three in a row happens by bad luck now and then. Busy services usually count a share, such as half of the last hundred calls.
- **One breaker for each service.** If weather and maps share one, trouble with the weather takes the maps away too.
- **Trying again should be one call.** When the rest is over, let a single request through first. If everyone goes at once, the service is knocked over just as it gets up.
- **Tell someone.** An open breaker hides the problem so well that nobody may report it. Log each time it opens, and alert when it stays open.

**Try it:** change the rest to 5 seconds, then to 60. How many visitors wait for a failure, and when does the weather come back?
