> **Back-of-the-envelope estimation** is a rough calculation of how much traffic and data a system has to handle, made with a few assumptions and simple arithmetic before you choose a design.

A photo club wants an app in which its members share pictures. The team spends half of the first design meeting on how to split the database over eight servers. Nobody has asked how many pictures there will be.

A few minutes of rough arithmetic settle many of these arguments, because they show which part of the system is large and which isn't. The result doesn't have to be exact. It has to be close enough to tell you whether you need one server or a hundred.

## Requests per second

Start with what people do in a day, and turn it into requests per second. These are the assumptions: 200,000 members open the app on a normal day and look at 10 pictures each. Together they add 100,000 pictures. On Sunday evenings, there's five times as much traffic as on average:

```ts
const secondsPerDay = 86_400;
const members = 200_000;
const viewsEach = 10;
const picturesPerDay = 100_000;
const peak = 5;

const perSecond = (perDay: number) => (perDay / secondsPerDay).toFixed(1);

console.log('Views per second, average:', perSecond(members * viewsEach));
console.log('Views per second, peak:', perSecond(members * viewsEach * peak));
console.log('New pictures per second, peak:', perSecond(picturesPerDay * peak));
```

```output
Views per second, average: 23.1
Views per second, peak: 115.7
New pictures per second, peak: 5.8
```

Two million views a day sound like a lot, and they're 116 a second at the busiest time. One ordinary database server handles thousands of simple reads a second. So one is enough, with a replica in case it fails, and the discussion about eight servers was unnecessary.

If you calculate in your head, use 100,000 seconds for a day. That makes 20 views a second on average, which is close enough.

## Storage

Now the size. A picture is about 3 MB, and its title and place are about 500 bytes, so calculate the two separately. A provider charges about 2 cents a month for each gigabyte:

```ts
const picturesPerDay = 100_000;
const gigabyte = 1_000_000_000;
const dollarsPerGigabyte = 0.02;

function gigabytesPerYear(bytesEach: number): number {
  return Math.round((picturesPerDay * bytesEach * 365) / gigabyte);
}

const pictures = gigabytesPerYear(3_000_000);
const text = gigabytesPerYear(500);

console.log('Pictures after a year:', pictures.toLocaleString('en-US'), 'GB');
console.log('Titles and places after a year:', text, 'GB');
console.log('Monthly bill for the pictures:', Math.round(pictures * dollarsPerGigabyte), 'dollars');
```

```output
Pictures after a year: 109,500 GB
Titles and places after a year: 18 GB
Monthly bill for the pictures: 2190 dollars
```

The text would fit on a laptop. The pictures are 6,000 times larger, so they need another place. Put the text in the database, and the pictures in **object storage**, which is a service that stores whole files and gives each one a URL, such as Amazon S3. The database stores only the URLs.

The calculation also shows a cost that nobody has mentioned. The monthly bill grows by the same amount every year for as long as nobody deletes anything. Somebody should know that before the club promises that the app will always be free.

## Bandwidth

The requests are fine, and so is the storage. What about sending the pictures to the people who look at them? Here are 116 views a second, once with the original pictures and once with smaller versions of 200 kB:

```ts
const viewsAtPeak = 116; // per second
const megabits = (bytes: number) => (bytes * 8) / 1_000_000;

const original = megabits(3_000_000) * viewsAtPeak;
const small = megabits(200_000) * viewsAtPeak;

console.log('Original pictures:', Math.round(original), 'megabits per second');
console.log('Small versions:', Math.round(small), 'megabits per second');
```

```output
Original pictures: 2784 megabits per second
Small versions: 186 megabits per second
```

A server with a connection of 1,000 megabits per second can't send the originals to everybody on a Sunday evening. This would have been the first thing to break, and it wasn't on anybody's list. To solve it, create a small version of each picture when it's uploaded. Then let a **content delivery network** (CDN) deliver them, which is a group of servers in many places that keep copies of files close to the people who want them.

That's the purpose of an estimate. You look for the one number that's too large, spend your effort there, and keep the rest simple.

## Numbers worth remembering

They're rough, and they change as hardware gets faster. What matters is how far apart they are:

| Operation                                      | Takes about      |
| ---------------------------------------------- | ---------------- |
| Read from memory                               | 100 nanoseconds  |
| Read from an SSD                               | 100 microseconds |
| Round trip to a server in the same data center | 500 microseconds |
| Round trip across an ocean                     | 100 milliseconds |

A read from an SSD takes about a thousand times as long as one from memory. A page that needs ten round trips across an ocean, one after the other, takes a second, however fast your code is.

## Trade-offs

- **How exact to be.** Being right within a factor of ten is often enough. You'd build the same system for 116 requests a second as for 300, but not for 10,000. Don't spend an afternoon on the second digit.
- **Which assumptions to share.** All of them. "I'm assuming ten views for each member" lets somebody who knows better correct you. A number without a source gets repeated until everyone believes it.
- **The average or the peak.** The system has to survive the peak, so ask when the busiest hour is. It may have five times the average traffic, and for a shop on the day of a sale much more.
- **How much growth to plan for.** Leave room for ten times as much. Building for a thousand times as much costs you now, and by then you'll know things that change the design anyway.
- **When to stop estimating.** An estimate helps you begin. Once the system runs, measure the real numbers and see which assumption was wrong.

**Try it:** the club also wants videos of 20 seconds, at 40 MB each, and one in ten uploads will be one. Which of the three results changes the design?

## Explain it

Answer out loud before you open the points: **roughly how much traffic and storage does an app for sharing pictures need?**

<details>
<summary>What a good answer covers</summary>

- Say your assumptions out loud: how many people use it in a day, how many pictures each of them looks at and adds, and how large a picture is.
- For the traffic, divide the views in a day by 100,000 seconds. Then multiply by the peak, such as five times the average.
- For the storage, multiply the new pictures in a day by their size and by 365. Calculate the text separately, because it's thousands of times smaller.
- Check the bandwidth as well, which is the views per second times the size of a picture. It can reach its limit long before the number of requests does.
- End with what the numbers mean for the design, such as object storage, smaller versions and a CDN. Being right within a factor of ten is often enough.

</details>
