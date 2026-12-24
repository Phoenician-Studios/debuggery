> **Sharding** is splitting the data of one database into parts, called shards, that live on different servers. Each server then stores, and writes, only its own part.

A running app saves every run its users make, with the route and the time for each kilometer. It has replicas for reading, and a cache. Then the first warm Sunday of spring comes, and saving a run takes ten seconds. Every run has to be saved on the one primary, and adding replicas doesn't change that.

When a single database can't keep up with the writes, it's time to shard. What decides everything is how you choose the shard a run goes to. The value you choose it by is called the shard key.

```ts
const runs = Array.from({ length: 1000 }, (_, id) => ({ user: (id * 7) % 400, month: 4 }));

function savesPerDatabase(choose: (run: { user: number; month: number }) => number) {
  const saves = [0, 0, 0, 0];
  for (const run of runs) {
    const database = choose(run);
    saves[database] = (saves[database] ?? 0) + 1;
  }
  return saves;
}

console.log(
  'by month:',
  savesPerDatabase(({ month }) => month % 4),
);
console.log(
  'by user: ',
  savesPerDatabase(({ user }) => user % 4),
);
```

```output
by month: [ 1000, 0, 0, 0 ]
by user:  [ 250, 250, 250, 250 ]
```

Splitting by month looks tidy, but this Sunday's runs are all from the same month. One database gets all the work and three sit idle. Splitting by user spreads the saving, and keeps each person's runs together, so "show me my runs" still asks only one database.

It isn't free. "Who ran the furthest this week?" now has to ask all four and combine the answers, and it's as slow as the slowest one. Choose the key by the question you're asked most, and find another way to answer the rest, such as a table of weekly totals that a job keeps up to date.

## Adding a fifth database

`user % 4` works until you need five. [Remainders and modulo](/#/lessons/math-remainders) shows what happens then: change the number you divide by, and most things land somewhere new. While the data is on the move, everything is slow.

**Consistent hashing** avoids that. Picture a circle, like a clock face, called the hash ring. Each database gets a lot of spots on it, called virtual nodes. They're picked by a hash, which turns any text into a number that looks random. A user also gets a spot, and belongs to the first database you meet going clockwise. A new database only takes over the stretches just before its own spots, and everyone else stays where they were.

```ts
function hash(text: string) {
  let value = 2166136261;
  for (const letter of text) value = Math.imul(value ^ letter.charCodeAt(0), 16777619);
  value = Math.imul(value ^ (value >>> 16), 2246822507);
  value = Math.imul(value ^ (value >>> 13), 3266489909);
  return (value ^ (value >>> 16)) >>> 0;
}

function circleOf(databases: string[]) {
  const spots = databases.flatMap((name) =>
    Array.from({ length: 100 }, (_, index) => ({ at: hash(`${name}/${index}`), name })),
  );
  return spots.sort((a, b) => a.at - b.at);
}

function ownerOf(user: string, circle: { at: number; name: string }[]) {
  const at = hash(user);
  return (circle.find((spot) => spot.at >= at) ?? circle[0])?.name;
}

const users = Array.from({ length: 10_000 }, (_, id) => `user-${id}`);
const four = circleOf(['a', 'b', 'c', 'd']);
const five = circleOf(['a', 'b', 'c', 'd', 'e']);

const withRemainder = users.filter((user) => hash(user) % 4 !== hash(user) % 5);
const withCircle = users.filter((user) => ownerOf(user, four) !== ownerOf(user, five));
console.log('moved with a remainder:', withRemainder.length);
console.log('moved with a circle:', withCircle.length);
```

```output
moved with a remainder: 8050
moved with a circle: 2202
```

The new database should end up with a fifth of the users, so about 2,000 have to move whatever you do. The circle comes close to that. The remainder moves four times as many.

```experiment
add-shard
```

With one virtual node for each shard, few users move, but some shards end up with far more than others. Many nodes even that out, because each shard then owns many small stretches of the ring instead of one that may be large.

**Rendezvous hashing** gets the same result without a circle: for each user, hash the user together with each database's name, and pick the database with the highest number.

There's a simpler way that many systems use. Cut the data into far more parts than you have databases, say 1,000, and keep a small table that says which database holds which part. A user's part never changes. Growing means handing some whole parts to the new database and updating the table.

## One very popular key

Spreading users evenly doesn't spread the work evenly if one user is a celebrity with four million followers. All of that lands on one shard, and no way of hashing helps, because it's a single key.

```ts
const visits = new Map([
  ['celebrity', 9000],
  ['club', 600],
  ['Ana', 200],
  ['Raj', 200],
]);
const total = [...visits.values()].reduce((sum, count) => sum + count, 0);
const busiest = Math.max(...visits.values());
console.log(`the best split over 4 databases still gives one ${(busiest / total) * 100}%`);
```

```output
the best split over 4 databases still gives one 90%
```

Treat such a key differently. Cache it, or give it a database to itself, or keep several copies of it and read from any of them.

## What to weigh up

- **Do you need it yet?** Try the cheaper things first: indexes, a cache, a bigger machine, moving old data out of the way. Splitting is hard to undo, and every query you write afterwards has to live with it.
- **What did one database do for you?** A transaction across two shards isn't a simple transaction any more. Keeping an email address unique is hard when the users are in four places. Numbering rows 1, 2, 3 doesn't work either, so use random ids.
- **The key is close to permanent.** Changing it means moving everything while people use it. Look at your most common queries before you choose.
- **More databases, more bad days.** With 20 of them, one is having trouble far more often. [Probability](/#/lessons/math-probability) has the numbers. Each shard needs its own replica.
- **Could you split by feature first?** Moving the chat messages to a database of their own may buy years, and nothing else has to change.

**Try it:** in the second example, give each database 1 spot and not 100. Print who the users belonged to before they moved. Why would you rather have many spots?

## Explain it

Answer out loud before you open the points: **how would you choose a shard key?**

<details>
<summary>What a good answer covers</summary>

- It should spread the writes evenly. Splitting by date sends all of today's work to one shard.
- It should keep data that's read together on one shard, so the most common query asks only one.
- Queries that don't use the key have to ask every shard.
- One very popular key can still overload a shard, so handle it separately.
- Changing the key later means moving the data. First check whether an index, a cache or a bigger machine is enough.

</details>
