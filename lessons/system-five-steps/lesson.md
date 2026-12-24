> **System design** is deciding what parts a system has, how they work together and what each choice costs, so that the system does what's required of it.

"Design a site for a network of garden weather stations." You have a whiteboard, an hour and four people looking at you. Where do you start?

Most people start by drawing boxes. Then someone asks what happens when a station loses its connection, and the drawing has no answer, because nobody asked what the site has to promise.

A good design goes from requirements, to rough numbers, to the API and data, to an overall design, and then to its bottlenecks and trade-offs. The same five steps work in an interview, in a planning meeting and on your own.

1. **Requirements:** agree what it does.
2. **Rough numbers:** size it.
3. **API and data:** name the calls and what they need.
4. **Overall design:** draw the simplest one that works.
5. **Bottlenecks and trade-offs:** break it.

Here they are on the weather stations.

## 1. Requirements: agree what it does

Ask before you design. The answers here: 2,000 stations each send the temperature once a minute. Visitors open a map with the latest reading of every station, or a graph of one station's last week.

Then ask what must never go wrong. The map must never show an old reading as the current one, because gardeners cover their plants when it says frost. A graph that misses a few minutes is fine.

Interviewers call the first kind functional requirements, what it does, and the second kind non-functional, what it promises.

Say what you leave out, too. No forecasts, and no accounts.

**You're done when** you can say in three or four sentences what it does, what it promises and what it doesn't do. You'll come back to the promise in step 5. **It goes wrong when** you design for something nobody asked for.

## 2. Rough numbers: size it

Now the rough numbers. How many requests a second, and how much is there to keep?

```ts
const secondsADay = 24 * 60 * 60;
const stations = 2_000;
const readingsADay = stations * 24 * 60;
const viewsASecond = (50_000 * 10) / secondsADay; // ten times the average
const readingsAYear = readingsADay * 365;
const bytesEach = 50;

const show = (what: string, amount: number) => console.log(what, Math.round(amount));
show('readings a second coming in:', readingsADay / secondsADay);
show('map views a second at the peak:', viewsASecond);
show('readings a second going out:', viewsASecond * stations);
show('millions of readings a year:', readingsAYear / 1e6);
show('GB a year:', (readingsAYear * bytesEach) / 1e9);
```

```output
readings a second coming in: 33
map views a second at the peak: 6
readings a second going out: 11574
millions of readings a year: 1051
GB a year: 53
```

The peak is a guess: ten times the average of 50,000 views a day. Even so, one server and one database can do this.

Look at what goes in and what comes out. Every view of the map needs 2,000 readings, so the site reads about 350 times as many as it saves. And after a year there are a billion to look through. The map has to find its readings without searching all of them, and that decides the design.

**You're done when** you can say which number decides the design, and whether one server can carry it. **It goes wrong when** you work out all of them to three digits, or none at all.

## 3. API and data: name the calls and what they need

What do you store, and who asks for what? Write the calls first, because they decide how the data has to be found.

- A station sends a reading: station, time, temperature.
- The map asks for the latest reading of every station.
- The graph asks for one station's last week.

The graph wants the readings sorted by station and time. The map wants 2,000 rows out of a billion, 6 times a second. So keep the latest ones apart.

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
console.log('kept for the graph:', history.length);
console.log('kept for the map:', latest.size);
```

```output
kept for the graph: 3
kept for the map: 2
```

**You're done when** every call has a quick way to find its data. **It goes wrong when** you pick a database before you know what you'll ask it.

## 4. Overall design: draw the simplest one that works

Stations send readings to a server. The server saves each one twice, in the history and in the latest readings. The map and the graph read from the same database. That's a server, a database and the pages, and step 2 says they're enough. Interviewers call this drawing the high-level design.

Now follow one reading through it, from the garden to the map. If you can't say what happens at an arrow, that's the part to talk about.

**You're done when** you can follow every call from step 3 through the drawing. **It goes wrong when** a box is there because big companies have one. A queue, a cache or a second database needs a number from step 2 or a promise from step 1 to earn its place.

## 5. Bottlenecks and trade-offs: break it

Go back to the promise, and look for a way to break it. A station loses its connection for an hour. The map still has its last reading, and that's soon an old one. So show the time next to it, and gray it out after five minutes.

The station keeps its readings and sends them all when it's back. What if the old ones arrive after a new one?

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
console.log('keeping the last to arrive:', lastToArrive?.degrees);
console.log('keeping the newest:', newest?.degrees);
```

```output
keeping the last to arrive: 4
keeping the newest: -2
```

The first map says 4 degrees while the garden freezes. Comparing the times repairs it, and it costs one comparison.

Next, look for the bottleneck, the part that fills up first. If a phone company has a bad evening, 500 stations come back at once with an hour of readings each. That's 30,000 readings in a few seconds, on a server that usually gets 33 a second. Every repair has a trade-off. With a queue in front, where readings wait until the server gets to them, it survives, and the map is behind until the queue is empty. If stations send the newest reading first and the rest slowly, the map is right at once, but you have to update every station.

And how would you know? Watch the share of stations whose latest reading is over five minutes old. One is always broken somewhere, so a few are normal. When the share jumps, something is wrong, whichever box is to blame.

**You're done when** you've said what gives way first, what the repair costs and what you'd watch. **It goes wrong when** you list everything that could fail. Two failures that break a promise matter more than twenty that don't.

## Where each step goes deeper

- **Requirements:** [Monitoring and SLOs](/#/lessons/system-health) turns a promise into a number you can check.
- **Rough numbers:** [Back-of-the-envelope estimation](/#/lessons/system-estimating) does the sums for a bigger site.
- **API and data:** [API design](/#/lessons/system-api-design) and [Choosing a database](/#/lessons/system-choosing-database) are this step in full. [Sharding](/#/lessons/system-splitting-data) shows what happens when the calls and the data don't match.
- **Overall design:** [Load balancing](/#/lessons/system-load-balancing), [Caching](/#/lessons/system-caching) and [Message queues](/#/lessons/system-queues) are the boxes you'll reach for most, with what each one costs.
- **Bottlenecks and trade-offs:** [Timeouts and retries](/#/lessons/system-retries) and [Message ordering](/#/lessons/system-message-order) cover two of the most common ways.

## What to weigh up

- **It isn't a straight line.** Step 5 often sends you back to step 1 with a better question. Go back and change the answer.
- **Share out the time.** Spend about a fifth of it on the first two steps together, a fifth on the third, a fifth on the fourth and the rest on the fifth. That's where the interesting decisions are.
- **Say it out loud.** The people around you can only correct a guess they've heard.

Ready for a whole one? [Design a news feed](/#/interviews/news-feed) and [Design a chat app](/#/interviews/chat-app) ask the question the way an interviewer would, and show a strong answer after each step.

**Try it:** now the stations send wind too, every second instead of every minute. Go through the five steps again. Which is the first one with a different answer, and does the drawing change?
