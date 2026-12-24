> **Back-of-the-envelope estimation** is working out roughly how much traffic and data a system has to handle, with a few assumptions and simple arithmetic, before you choose a design.

A hiking club wants an app where its members share photos of their walks. In the first design meeting, half an hour goes on how to split the database over eight machines. Nobody has asked how many photos there will be.

A few minutes of rough arithmetic settles most of that argument. Start with what people do in a day, and turn it into requests each second. A day has 86,400 seconds. Call it 100,000 when you're doing it in your head.

```ts
const secondsInADay = 86_400;
const members = 200_000; // who open the app on a normal day
const viewsEach = 10;
const photosAdded = 100_000; // a day, by everyone together
const peak = 5; // Sunday evening, compared with the average

const perSecond = (aDay: number) => (aDay / secondsInADay).toFixed(1);
console.log('views on average:', perSecond(members * viewsEach));
console.log('views at the peak:', perSecond(members * viewsEach * peak));
console.log('photos added at the peak:', perSecond(photosAdded * peak));
```

```output
views on average: 23.1
views at the peak: 115.7
photos added at the peak: 5.8
```

Two million views a day sounds like a lot, and it's 116 a second at the busiest time. One ordinary database handles thousands of simple reads a second. So one is enough, with a replica in case it dies, and the half hour about eight machines was wasted.

## How much there is to keep

Now the size. Look at the photos and at the text about them separately.

```ts
const photosAdded = 100_000; // a day
const daysInAYear = 365;
const gigabyte = 1_000_000_000;

function gigabytesAYear(bytesEach: number) {
  return Math.round((photosAdded * bytesEach * daysInAYear) / gigabyte);
}

const photos = gigabytesAYear(3_000_000);
const text = gigabytesAYear(500);
console.log('photos:', photos, 'GB a year');
console.log('titles and places:', text, 'GB a year');
console.log('photos after a year, at 2 cents a GB:', Math.round(photos * 0.02), 'dollars a month');
```

```output
photos: 109500 GB a year
titles and places: 18 GB a year
photos after a year, at 2 cents a GB: 2190 dollars a month
```

The text fits on a laptop, and the photos are 6,000 times bigger. They don't belong in the same place. Text goes in the database. Photos go in **object storage**, a service that keeps whole files and gives each one an address, such as Amazon S3. The database keeps only those addresses.

There's a bill in there as well. It grows by the same amount every year, for as long as nobody deletes anything. Someone should know that before the app is free forever.

## The part nobody asked about

Requests are fine and storage is fine. What about sending the photos out?

```ts
const viewsAtPeak = 116; // a second
const megabitsPerByte = 8 / 1_000_000;

for (const [name, bytes] of [
  ['the original', 3_000_000],
  ['a small version', 200_000],
] as const) {
  console.log(`${name}: ${Math.round(viewsAtPeak * bytes * megabitsPerByte)} megabits a second`);
}
```

```output
the original: 2784 megabits a second
a small version: 186 megabits a second
```

A server with a connection of 1,000 megabits can't send the originals to everyone on a Sunday evening. This is what would have broken first, and it wasn't on anyone's list. The fix is an old one: make a small version of each photo when it's uploaded, and let a **content delivery network** (CDN) hand them out. That's a group of servers in many places that keep copies of files, so each one comes from somewhere near the person who asks.

That's what estimating is for. You're looking for the one number that's too big, so you can spend your effort there and keep the rest simple.

## Numbers worth remembering

They're rough, and they shift as machines get faster. What matters is how far apart they are.

- Reading something from memory takes about 100 nanoseconds.
- Reading from a fast disk takes about 100 microseconds, a thousand times as long.
- A round trip to another machine in the same data center takes about half a millisecond.
- A round trip across an ocean takes about 100 milliseconds. A page that makes ten of them in a row is slow, however fast your code is.

## What to weigh up

- **Being right to within ten times is enough.** 116 a second or 300 leads to the same design. 116 or 10,000 doesn't. Don't spend an afternoon on the second digit.
- **Say your guesses out loud.** "I'm assuming ten views each" invites someone who knows to correct you. A number with no source gets repeated until everyone believes it.
- **The peak decides, and not the average.** Ask what your busiest hour is. For some it's five times the average, and for a shop on a sale day it can be fifty.
- **How soon will it be ten times bigger?** Leave room for the next step or two. Building for a thousand times more people costs you now, and by then you'll know things that change the design anyway.
- **Then measure.** An estimate gets you started. Once it runs, look at the real numbers and see which guess was wrong.

**Try it:** the club wants 20-second videos too, at 40 MB each, and one in ten posts will be one. Which of the three numbers changes your mind about the design?
