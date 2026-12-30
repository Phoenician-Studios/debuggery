> A **`Date`** in JavaScript is an object that stores a single moment, as the number of milliseconds since the start of January 1, 1970 in **UTC**, which is known as the Unix epoch. It holds no time zone. A zone is only used when the moment is converted to a day and a time, or the other way around.

Date bugs often reach production, because they depend on where and when the code runs. On your own computer, everything is in one time zone, and in the middle of the month most calculations are right. A customer on the other side of the world, or the last day of August, is another matter.

**UTC** is the time that all other zones are defined from. New York is four or five hours behind it, and Tokyo is nine hours ahead, so the same moment can fall on different days in the two cities. Here, a plane lands, and the arrival is shown in both:

```ts
const landing = new Date('2026-07-01T02:00:00Z');

function show(moment: Date, timeZone: string): string {
  return moment.toLocaleString('en-US', {
    timeZone,
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
  });
}

console.log(landing.getTime());
console.log(show(landing, 'America/New_York'));
console.log(show(landing, 'Asia/Tokyo'));
```

```output
1782871200000
Tuesday 10:00 PM
Wednesday 11:00 AM
```

The `Z` at the end of the string means UTC. If you leave out `timeZone`, you get the zone of the computer that runs the code. That's why a date can be wrong for some customers, or only on the server, and right on your machine. When the zone matters, always pass it.

## A day isn't a moment

A birthday is a day on the calendar. It has no hour and no zone, and `Date` can't express that. When it reads a date without a time, it takes midnight in UTC. Now show that moment to somebody in New York:

```ts
const birthday = new Date('2026-08-20');

console.log(birthday.toISOString());
console.log(birthday.toLocaleDateString('en-US', { timeZone: 'America/New_York' }));
console.log(birthday.toLocaleDateString('en-US', { timeZone: 'UTC' }));
```

```output
2026-08-20T00:00:00.000Z
8/19/2026
8/20/2026
```

In New York, it's still the evening before. If you show the date in UTC, the zone that it was read in, you get the right day everywhere.

A date with a time and no `Z`, such as `'2026-08-20T00:00'`, is read differently, in the computer's own zone.

So decide first which kind of date you have, because each one is stored in its own way:

- **Something that happened**, such as an order or a sign-in, is a moment. Store it in UTC, and use the reader's zone only to show it.
- **A day**, such as a birthday or a holiday, has no zone. Keep the string `'2026-08-20'`, or use a type made for days, and don't convert it.
- **Something planned for later**, such as a dentist's appointment, needs the local time and the name of the zone. Governments change the rules for their clocks, and nine o'clock should stay nine o'clock.

## Adding a month

Months have different lengths. If you ask `Date` for a day that doesn't exist, it carries on into the next month. An elevator was inspected on August 31, and the next inspection is a month later:

```ts
function addMonthNaive(date: Date): Date {
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + 1);
  return next;
}

function addMonth(date: Date): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  // Day 0 is the day before the first, so this is the last day of the month we want.
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)));
}

const day = (date: Date) => date.toISOString().slice(0, 10);
const inspection = new Date('2026-08-31');
console.log(day(addMonthNaive(inspection)));
console.log(day(addMonth(inspection)));
```

```output
2026-10-01
2026-09-30
```

September has 30 days, so the first function ran over into October. The second one takes the last day of the month when the wanted day doesn't exist. Other rules are possible, and which one is right depends on the contract, so ask before you choose.

`Date` also counts the months from 0, so August is 7. If your result is off by exactly one month, look there first.

## Adding a day

Most of the United States and Europe change their clocks twice a year, which is called **daylight saving time**. On those dates, a day has 23 or 25 hours, so adding 24 hours isn't the same as adding a day:

```ts
const DAY = 24 * 60 * 60 * 1000;
const show = (date: Date) =>
  date.toLocaleString('en-US', {
    timeZone: 'America/New_York',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
  });

const saturday = new Date('2026-03-07T12:00:00-05:00');
console.log(show(saturday));
console.log(show(new Date(saturday.getTime() + DAY)));
```

```output
Mar 7, 12 PM
Mar 8, 1 PM
```

Noon became one o'clock, because the clocks went forward that night. To add a day, move to the next date and keep the local time. `date.setDate(date.getDate() + 1)` does that in the computer's own zone. For any other zone, use `Temporal`, which the next section describes: `Temporal.ZonedDateTime.from('2026-03-07T12:00[America/New_York]').add({ days: 1 })` is noon on March 8.

Tests should therefore cover a zone behind UTC, one ahead of it, the end of a month and a day when the clocks change.

## Temporal

`Temporal` is JavaScript's replacement for `Date`, with a separate type for each of these ideas. `Temporal.Instant` is a moment, `Temporal.PlainDate` is a day, and `Temporal.ZonedDateTime` is a moment in a named zone. `Temporal.PlainDate.from('2026-08-31').add({ months: 1 })` gives you September 30.

Node.js has it from version 26. Check that the browsers you support have it too. Until they do, use a library such as date-fns or Luxon.

## Explain it

Answer out loud before you open the points: **how would you store and show dates in an application with users in several time zones?**

<details>
<summary>What a good answer covers</summary>

- Something that happened is a moment. Store it in UTC and convert it to the reader's zone when you show it.
- A calendar day, such as a birthday, has no time zone. Store it as a date without a time, and don't convert it.
- An appointment in the future needs its local time and the name of its zone, because the rules for the zone can change.
- Pass the time zone yourself, so the result doesn't depend on the machine.
- Test with a zone behind UTC, one ahead of it, the end of a month and a day when the clocks change.

</details>
