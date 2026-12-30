> **Monitoring** is the practice of measuring whether a system does what people need from it. A **service level objective** (SLO) is the target that you set for that, such as "99.9% of sign-ins succeed".

For forty minutes, nobody could sign in to an app for learning languages. Everything on the team's dashboard was green. All the servers were running, and they weren't busy. They weren't busy because nobody could get in. The team found out from a teacher's angry message.

The dashboard answered the question "Are the servers running?" The question that matters is "Do people get what they came for?" This lesson shows how to measure that, how to decide what's good enough, and when to wake somebody up.

## Measure what people notice

Measure each request from the point of view of the person who sent it: did it work, and was it fast enough? A measurement like this is called a **service level indicator** (SLI). Here are eight requests to the app. A request counts as good if it didn't fail on the server and took no more than a second:

```ts
const requests = [
  { page: 'Sign in', status: 500, ms: 30 },
  { page: 'Lesson', status: 200, ms: 120 },
  { page: 'Lesson', status: 200, ms: 4200 },
  { page: 'Sign in', status: 500, ms: 28 },
  { page: 'Lesson', status: 200, ms: 180 },
  { page: 'Sign in', status: 503, ms: 31 },
  { page: 'Lesson', status: 404, ms: 40 },
  { page: 'Lesson', status: 200, ms: 90 },
];

const isGood = ({ status, ms }: { status: number; ms: number }) => status < 500 && ms <= 1000;

for (const page of ['Sign in', 'Lesson']) {
  const ofPage = requests.filter((request) => request.page === page);
  console.log(`${page}: ${ofPage.filter(isGood).length} of ${ofPage.length} good`);
}

const averageTime = (list: typeof requests) =>
  Math.round(list.reduce((sum, { ms }) => sum + ms, 0) / list.length);
const signIns = requests.filter(({ page }) => page === 'Sign in');
console.log(`All requests: ${averageTime(requests)} ms on average`);
console.log(`Sign-ins: ${averageTime(signIns)} ms on average`);
```

```output
Sign in: 0 of 3 good
Lesson: 4 of 5 good
All requests: 590 ms on average
Sign-ins: 30 ms on average
```

Look at each thing that people do separately. Taken together, half of the requests were good, and you'd have to search for the reason. Separately, you see at once that nobody can sign in.

The failed sign-ins are also the fastest requests in the list, because an error takes less work than a success. A chart of response times alone would have looked better than usual. [Averages and percentiles](/lessons/math-percentiles) shows what else an average hides.

Two of the requests may surprise you. The one that took four seconds counts as bad, although it worked in the end. The 404 counts as good, because the app correctly said that there's no such lesson.

For a dashboard, start with the **four golden signals** from Google's book on site reliability engineering:

- **Traffic:** how many requests arrive.
- **Errors:** how many of them fail.
- **Latency:** how long they take.
- **Saturation:** how full the service is, such as its disks, its memory and its connection pools. These cause no problems until the moment when they're full.

## Decide what's good enough

"It should always work" isn't a target, because nobody can meet it. Choose a number, such as 99.9% of the requests in a month. That also tells you how many may fail, which is called the **error budget**. This service gets 10 million requests a month, and 6,500 of them have failed in the first ten days:

```ts
const requestsPerMonth = 10_000_000;
const target = 0.999;
const budget = Math.round(requestsPerMonth * (1 - target));

const day = 10;
const failed = 6500;
const lastDay = Math.floor(budget / (failed / day));

console.log('Requests that may fail in a month:', budget);
console.log(`Used after ${day} days: ${Math.round((failed / budget) * 100)}%`);
console.log('At this rate, used up on day', lastDay);
```

```output
Requests that may fail in a month: 10000
Used after 10 days: 65%
At this rate, used up on day 15
```

The budget turns an argument about risk into a calculation. While there's plenty left, release the risky change. If it's going to run out on day 15, stop adding features and fix what's failing. It works because everybody agreed on the number before there was a problem.

Each additional nine leaves a tenth of the budget. At 99.9%, a service can be down for 43 minutes in a month. At 99.99%, it's 4 minutes, which is less than a person needs to wake up and open a laptop. So don't promise more than people need, or more than the services that you depend on promise you.

If you make a promise to customers, it goes into a **service level agreement** (SLA). That's a contract that says what happens if you miss a target, such as a refund. Set your own SLO higher than the one in the contract, so that you find out about a problem before it costs you money.

## When to wake somebody up

These are the failures among every 1,000 requests, minute by minute. Something breaks in minute 8. The example compares two rules for an alert:

```ts
const failures = [0, 1, 0, 2, 0, 1, 0, 0, 60, 80, 70, 90];

const anyFailure = failures.flatMap((count, minute) => (count > 0 ? [minute] : []));

const highAverage = failures.flatMap((_, minute) => {
  const lastThree = failures.slice(Math.max(0, minute - 2), minute + 1);
  const average = lastThree.reduce((sum, count) => sum + count, 0) / 3;
  return average > 10 ? [minute] : [];
});

console.log('Any failure, alerts in minutes:', anyFailure.join(', '));
console.log('Over 1% in three minutes, alerts in minutes:', highAverage.join(', '));
```

```output
Any failure, alerts in minutes: 1, 3, 5, 8, 9, 10, 11
Over 1% in three minutes, alerts in minutes: 8, 9, 10, 11
```

The first rule sends three alerts before anything is wrong. After a week of that, people ignore them, including the one that matters. The second rule stays quiet until there's a real problem, and still notices it in the first minute.

It misses a small problem that lasts, though. If half a percent of the requests fail all day, that uses up the budget as well. So many teams have two alerts. One wakes somebody up when the budget is being used up quickly. The other opens a ticket when it's being used up slowly.

## Trade-offs

- **What you send alerts for.** "One in twenty sign-ins fails" is worth waking up for. "The processor is at 90%" may be a server that's doing its job. Keep that one on the dashboard, for when you look for a cause.
- **What the person should do.** If an alert doesn't lead to an action, remove it. In the others, link to the first steps.
- **What happens when there's no data.** A nightly backup that never starts causes no errors. Send an alert when it hasn't reported a success by the morning.
- **Whether you can follow one request.** Give each request an id when it arrives, and pass it on to every service that handles it. Metrics tell you that something is wrong. With the id, **logs** and **traces** tell you where.
- **Whether you also check from outside.** If your own network is down, your own monitoring can't tell you. A small program somewhere else that signs in every minute would have found this problem within a minute.
- **What you keep.** Detailed logs cost money and can leak. Keep them for days, and keep the totals for years. Never log passwords, or what people wrote.

**Try it:** add a minute with 40 failures between the quiet ones. Does the second rule wake somebody up, and do you think it should?

## Explain it

Answer out loud before you open the points: **what's the difference between an SLI, an SLO and an SLA, and what is an error budget for?**

<details>
<summary>What a good answer covers</summary>

- An SLI is a measurement of what people notice, such as the share of sign-ins that work and take no more than a second.
- An SLO is the target for it, such as 99.9% in a month.
- An SLA is a contract with your customers that says what happens if you miss a target. Set your own SLO higher, so that you notice first.
- The error budget is what the SLO allows to fail. While there's plenty left, you can release a risky change. When it's running out, you fix what's failing first.
- It's also a good reason for an alert: wake somebody up when the budget is being used up quickly, and not when a processor is busy.

</details>
