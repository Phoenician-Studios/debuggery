> **System design** is the process of deciding which parts a system has, how they work together and what each choice costs, so that the system does what's required of it.

In an interview, it starts with a sentence such as "Design a site for a network of garden weather stations", and you have about an hour. At work, it starts with a request that isn't much more precise. Most people begin by drawing boxes. Then somebody asks what the site shows when a station loses its connection, and the drawing has no answer, because nobody asked what the site has to promise.

Working in a fixed order prevents that, because each step gives the next one what it needs:

1. **Requirements:** agree on what the system does.
2. **Rough numbers:** find out how large it is.
3. **API and data:** name the calls and the data that they need.
4. **Overall design:** draw the simplest system that works.
5. **Bottlenecks and trade-offs:** look for ways to break it.

The rest of this lesson goes through the five steps with the weather stations.

## 1. Requirements: agree on what the system does

Ask before you design. Suppose that these are the answers: 2,000 stations measure the temperature in people's gardens, and each sends a reading once a minute. Visitors open a map with the latest reading of every station, or a graph of one station's last week.

Then ask what must never go wrong. Gardeners cover their plants when the map says frost, so it must never show an old reading as the current one. A graph that's missing a few minutes is acceptable.

What the system does is called its **functional requirements**. What it promises while doing it, such as how fast, how reliable or how recent, is called its **non-functional requirements**. Say what you leave out as well, because otherwise everybody assumes something different. Here that's forecasts and user accounts.

**You're done when** you can say in three or four sentences what the system does, what it promises and what it doesn't do. **It goes wrong when** you design for something that nobody asked for.

## 2. Rough numbers: find out how large it is

How many requests arrive per second, and how much data is there to keep? You'll have to assume some of the numbers. Here that's 50,000 views of the map a day, a peak of ten times the average, and 50 bytes for each reading:

```ts
const secondsPerDay = 24 * 60 * 60;
const stations = 2_000;
const viewsPerDay = 50_000;
const peak = 10;
const bytesPerReading = 50;

const savedPerDay = stations * 24 * 60;
const savedPerYear = savedPerDay * 365;
const viewsPerSecond = (viewsPerDay * peak) / secondsPerDay;

const show = (label: string, value: number) =>
  console.log(`${label}: ${Math.round(value).toLocaleString('en-US')}`);

show('Readings saved per second', savedPerDay / secondsPerDay);
show('Map views per second at the peak', viewsPerSecond);
show('Readings sent per second at the peak', viewsPerSecond * stations);
show('Readings after a year', savedPerYear);
show('Gigabytes after a year', (savedPerYear * bytesPerReading) / 1e9);
```

```output
Readings saved per second: 33
Map views per second at the peak: 6
Readings sent per second at the peak: 11,574
Readings after a year: 1,051,200,000
Gigabytes after a year: 53
```

None of this is too much for one server and one database. The interesting part is the difference between what comes in and what goes out. Every view of the map needs 2,000 readings, so at the peak the site sends about 350 times as many readings as it saves. After a year there are a billion of them. The map can't search through a billion readings several times a second, and that decides the design.

**You're done when** you can say which number decides the design, and whether one server is enough. **It goes wrong when** you calculate everything to three digits, or nothing at all.

## 3. API and data: name the calls and the data that they need

Write down the calls first, because they decide how the data has to be found:

- `POST /readings`: a station sends its id, the time and the temperature.
- `GET /map`: returns the latest reading of every station.
- `GET /stations/{id}/readings`: returns the readings of one station's last week.

The graph needs readings by station and time, and an index on those two columns finds them quickly. The map needs 2,000 rows out of a billion. So keep the latest reading of each station in a place of its own, and replace it whenever a new one arrives:

```ts
interface Reading {
  station: string;
  minute: number;
  degrees: number;
}

const history: Reading[] = [];
const latest = new Map<string, Reading>();

function receive(reading: Reading) {
  history.push(reading);
  latest.set(reading.station, reading);
}

receive({ station: 'Mill Lane', minute: 1, degrees: 4 });
receive({ station: 'Harbor', minute: 1, degrees: 7 });
receive({ station: 'Mill Lane', minute: 2, degrees: 3 });

console.log('Readings kept for the graphs:', history.length);
console.log('Readings kept for the map:', latest.size);
```

```output
Readings kept for the graphs: 3
Readings kept for the map: 2
```

However many readings there are, the map reads one for each station.

**You're done when** every call has a quick way to find its data. **It goes wrong when** you choose a database before you know what you'll ask it.

## 4. Overall design: draw the simplest system that works

The stations send their readings to a server. The server saves each one in the history and in the latest readings, which are two tables in the same database. The map and the graphs read from those tables through the same server. This drawing of the main parts and how they're connected is called the **high-level design**, and the numbers from step 2 say that you need no more than this.

Now follow a single reading through it, from the garden to the map. If you can't say what happens at an arrow, that's the part to talk about.

**You're done when** you can follow every call from step 3 through the drawing. **It goes wrong when** a box is there because large companies have one. A queue, a cache or a second database is more to run and to repair, so add it only for a number from step 2 or a promise from step 1.

## 5. Bottlenecks and trade-offs: look for ways to break it

Go back to the promise and look for a way to break it. A station loses its connection for an hour. The map still shows its last reading, which is soon an old one. So show the time next to each reading, and gray it out after five minutes.

The station keeps its readings during that hour, and sends them all when it's back. They can overtake each other on the way, so an old one may arrive last. Compare two ways to decide which reading the map shows:

```ts
interface Reading {
  minute: number;
  degrees: number;
}

const arriving: Reading[] = [
  { minute: 60, degrees: -2 },
  { minute: 1, degrees: 4 }, // an hour late
];

let lastToArrive: Reading | undefined;
let newest: Reading | undefined;
for (const reading of arriving) {
  lastToArrive = reading;
  if (!newest || reading.minute > newest.minute) newest = reading;
}

console.log(`Keep the last to arrive: ${lastToArrive?.degrees} degrees`);
console.log(`Keep the newest: ${newest?.degrees} degrees`);
```

```output
Keep the last to arrive: 4 degrees
Keep the newest: -2 degrees
```

The first way shows 4 degrees while the garden freezes, and `receive` in step 3 works like that. Comparing the times fixes it.

Next, look for the **bottleneck**, which is the part that reaches its limit first. When a phone company has an outage, 500 stations may come back at once, each with an hour of readings. That's 30,000 readings within a few seconds, for a server that usually gets 33 a second. There are several ways to deal with that, and each has a **trade-off**:

- **Put a queue in front of the server.** The readings wait there until the server gets to them, so it survives. The map is out of date until the queue is empty.
- **Let the stations send the newest reading first, and the older ones slowly.** The map is right at once. You have to update the software on every station.

Finally, decide how you'd notice a problem. Watch the share of stations whose latest reading is more than five minutes old. A few are always broken, so a small share is normal. When it jumps, something is wrong, whichever part is responsible.

**You're done when** you've said what reaches its limit first, what the fix costs and what you'd watch. **It goes wrong when** you list everything that could fail. Two failures that break a promise matter more than twenty that don't.

## Where each step goes deeper

- **Requirements:** [Monitoring and SLOs](/#/lessons/system-health) turns a promise into a number that you can check.
- **Rough numbers:** [Back-of-the-envelope estimation](/#/lessons/system-estimating) goes through the calculation for a larger site.
- **API and data:** [API design](/#/lessons/system-api-design) and [Choosing a database](/#/lessons/system-choosing-database) cover this step, and [Sharding](/#/lessons/system-splitting-data) shows what happens when the calls don't fit the way the data is stored.
- **Overall design:** [Load balancing](/#/lessons/system-load-balancing), [Caching](/#/lessons/system-caching) and [Message queues](/#/lessons/system-queues) cover the parts you'll need most often, with what each of them costs.
- **Bottlenecks and trade-offs:** [Timeouts and retries](/#/lessons/system-retries) and [Message ordering](/#/lessons/system-message-order) cover two common ways for a system to break.

## Using the steps

- **Go back when you have to.** Step 5 often shows that a requirement was missing. Change the answer in step 1 and see what else changes.
- **Leave time for the end.** Spend about a fifth of the time on the first two steps together, a fifth each on the third and the fourth, and the rest on the last one. That's where you weigh one choice against another, which is what an interviewer wants to hear.
- **Say your assumptions out loud.** The people around you can only correct a guess that they've heard.

To practice with a whole question, [design a news feed](/#/interviews/news-feed) or [design a chat app](/#/interviews/chat-app). Both show a good answer after each step.

**Try it:** now the stations send the wind as well, every second instead of every minute. Go through the five steps again. Which is the first one with a different answer, and does the drawing change?
