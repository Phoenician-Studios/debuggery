> A **`Date`** in JavaScript is a single moment, stored as the number of milliseconds since January 1, 1970 in **UTC**. It holds no time zone. A zone is only used when the moment is turned into a day and a time, or the other way round.

**UTC** is the time that all other zones are defined from. New York is four or five hours behind it, and Tokyo is nine hours ahead. So the same moment can be a different day in two places.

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

The `Z` at the end means UTC. If you leave out `timeZone`, you get the zone of the computer that runs the code. That's why a date bug can show up for some customers and never on your own machine, or only on the server.

## A day isn't a moment

A birthday is a day on the calendar. It has no hour and no zone, and `Date` can't express that. When it reads a date without a time, it takes midnight in UTC.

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

In New York it's still the evening before. Showing the date in UTC, the zone it was read in, gives the right day everywhere.

To make it harder to remember, a date with a time and no `Z`, such as `'2026-08-20T00:00'`, is read in the computer's own zone.

- **Something that happened**, such as an order or a login: store the moment in UTC, and use the reader's zone only to show it.
- **A day**, such as a birthday or a holiday: keep the text `'2026-08-20'`, or use a type made for days.
- **Something planned for later**, such as a dentist's appointment: store the local time and the name of the zone. Governments change their clocks, and nine o'clock should stay nine o'clock.

## Adding a month

Months have different lengths. `Date` accepts a day that doesn't exist and carries on into the next month.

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

There's no August 31 in September, so the first one ran over into October. The second takes the last day of the month when the wanted day doesn't exist. That's a decision for the business to make, so ask. Months count from 0 in `Date`, which is a common reason for being one month off.

## Adding a day

Most of the United States and Europe change their clocks twice a year, which is called **daylight saving time**. On those dates a day has 23 or 25 hours, so adding 24 hours isn't the same as adding a day.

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

Noon became one o'clock, because the clocks went forward that night.

## Temporal

`Temporal` is JavaScript's replacement for `Date`. It has a type for each idea: `Temporal.Instant` is a moment, `Temporal.PlainDate` is a day, and `Temporal.ZonedDateTime` is a moment in a named zone. `Temporal.PlainDate.from('2026-08-31').add({ months: 1 })` gives September 30. Node has it from version 26. Check that the browsers you support have it too, and until then use a library such as date-fns or Luxon.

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
