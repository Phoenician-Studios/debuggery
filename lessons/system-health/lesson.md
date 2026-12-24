> **Monitoring** is measuring whether a system does what people need from it. A **service level objective** (SLO) is the target you set for that, such as "99.9% of sign-ins succeed".

For forty minutes nobody could sign in to a language-learning app. Every light on the team's dashboard was green: all the servers were up, and they were hardly busy. They were hardly busy because nobody could get in. The team found out from a post by an angry teacher.

The dashboard answered "are the machines running?" The question that matters is "are people getting what they came for?" So measure it where they'd notice: did the request work, and was it quick enough?

```ts
const requests = [
  { page: 'sign in', status: 500, ms: 30 },
  { page: 'lesson', status: 200, ms: 120 },
  { page: 'lesson', status: 200, ms: 4200 },
  { page: 'sign in', status: 500, ms: 28 },
  { page: 'lesson', status: 200, ms: 180 },
  { page: 'sign in', status: 503, ms: 31 },
  { page: 'lesson', status: 404, ms: 40 },
  { page: 'lesson', status: 200, ms: 90 },
];

const worked = ({ status, ms }: { status: number; ms: number }) => status < 500 && ms <= 1000;

for (const page of ['sign in', 'lesson']) {
  const ofPage = requests.filter((request) => request.page === page);
  const good = ofPage.filter(worked).length;
  console.log(`${page}: ${good} of ${ofPage.length} good`);
}
const average = requests.reduce((sum, { ms }) => sum + ms, 0) / requests.length;
console.log('average time:', Math.round(average), 'ms');
```

```output
sign in: 0 of 3 good
lesson: 4 of 5 good
average time: 590 ms
```

Look at each thing people do on its own. Put together, half of the requests were good, and you'd have to dig to learn that nobody can sign in. The failed sign-ins are also the fastest requests in the list, so a chart of the average time would have looked better than usual. [Averages and percentiles](/#/lessons/math-percentiles) has more on what an average hides.

A request that takes four seconds counts as bad here, even though it worked in the end. The 404 counts as good, because the app answered correctly that there's no such lesson.

Four things are worth a chart for any service: how many requests come in, how many fail, how long they take, and how full it is. The last one covers disks, memory and connection pools, which are fine right up to the moment they aren't.

## How good is good enough?

"It should always work" isn't a target, because nobody can meet it. Pick a number, such as 99.9% of requests in a month. That also tells you how much may go wrong, which is called the error budget.

```ts
const requestsAMonth = 10_000_000;
const target = 0.999;
const budget = Math.round(requestsAMonth * (1 - target));

const day = 10;
const failedSoFar = 6500;
const lastsUntil = Math.floor(budget / (failedSoFar / day));

console.log('may fail this month:', budget);
console.log(`after ${day} days: ${Math.round((failedSoFar / budget) * 100)}% used`);
console.log('at this rate it runs out on day', lastsUntil);
```

```output
may fail this month: 10000
after 10 days: 65% used
at this rate it runs out on day 15
```

This turns an argument into a sum. With plenty of budget left, release that risky change. If it runs out on day 15, stop adding features and fix what's failing. Both sides agreed on the number before anyone was upset.

Each extra nine is ten times harder. At 99.9%, a service can be down for 43 minutes in a month. At 99.99% it's four, which is less time than it takes a person to wake up and find their laptop. So don't promise more than people need, or more than the services you depend on can give you.

## When to wake someone up

Here are the failures out of every 1,000 requests, minute by minute. Something breaks near the end.

```ts
const failures = [0, 1, 0, 2, 0, 1, 0, 0, 60, 80, 70, 90];

const anyFailure = failures.flatMap((count, minute) => (count > 0 ? [minute] : []));

const sustained = failures.flatMap((_, minute) => {
  const lastThree = failures.slice(Math.max(0, minute - 2), minute + 1);
  const average = lastThree.reduce((sum, count) => sum + count, 0) / 3;
  return average > 10 ? [minute] : [];
});

console.log('alert on any failure, at minutes:', anyFailure.join(', '));
console.log('alert on 1% over three minutes:', sustained.join(', '));
```

```output
alert on any failure, at minutes: 1, 3, 5, 8, 9, 10, 11
alert on 1% over three minutes: 8, 9, 10, 11
```

The first rule goes off three times for nothing before the real problem starts. After a week of that, people mute it, and then it's no use on the night it matters. The second rule stays quiet until something is really wrong, and still catches it in the first minute.

A smaller leak needs a slower rule: half a percent failing all day also empties the budget. Many teams have two alerts, one that wakes someone for a fast burn and one that opens a ticket for a slow one.

## What to weigh up

- **Alert on what people feel.** "One in twenty sign-ins fails" is worth waking up for. "The processor is at 90%" may be a server doing its job. Keep that one on a chart, for when you're looking for the cause.
- **What should the person do?** If an alert has no answer to that, it isn't an alert. Put a link to the first steps in it.
- **Silence looks like health.** A nightly backup that never starts causes no errors. Alert when it hasn't reported success by morning.
- **Can you follow one request?** Give each one an id when it comes in, and pass it along to every service it touches. Then you can find its whole story in the logs. Charts tell you that something is wrong, and logs and traces tell you where.
- **Watch from outside too.** If your own network is down, your own monitoring won't tell you. A small check from somewhere else that signs in every minute would have caught this one in the first minute.
- **Measuring costs money, and can leak.** Keep detailed logs for days and totals for years. Never log passwords, or what people wrote.

**Try it:** add a minute with 40 failures between the quiet ones. Does the second rule wake someone up, and do you think it should?
