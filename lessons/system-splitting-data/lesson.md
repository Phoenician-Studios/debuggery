> **Sharding** is a method of splitting the data of one database into parts, called shards, that are stored on different servers. Each server stores only its own part, and handles the writes for it.

An app for cyclists saves every ride that its users record, with the route and the speed. It has replicas for the reads, and a cache. Then the first warm Sunday of spring arrives, and saving a ride takes ten seconds. Every ride has to be written by the one primary, and more replicas don't change that.

When one database can't keep up with the writes anymore, sharding is the way to add more of them. It's also hard to undo. How well it works depends above all on one decision, which is how you choose the shard for each ride. The value that you choose it by is called the **shard key**.

## Choosing the shard key

This spreads 1,000 rides from that Sunday over four shards, once by the month of the ride and once by the user:

```ts
const rides = Array.from({ length: 1000 }, (_, id) => ({ user: (id * 7) % 400, month: 4 }));

function writesPerShard(choose: (ride: { user: number; month: number }) => number): number[] {
  const writes = [0, 0, 0, 0];
  for (const ride of rides) {
    const shard = choose(ride);
    writes[shard] = (writes[shard] ?? 0) + 1;
  }
  return writes;
}

const byMonth = writesPerShard(({ month }) => month % 4);
const byUser = writesPerShard(({ user }) => user % 4);

console.log('Writes per shard, by month:', byMonth);
console.log('Writes per shard, by user:', byUser);
```

```output
Writes per shard, by month: [ 1000, 0, 0, 0 ]
Writes per shard, by user: [ 250, 250, 250, 250 ]
```

Splitting by month looks tidy, but all of this Sunday's rides are from the same month. One shard gets all the work, and three have nothing to do. Splitting by user spreads the writes. It also keeps the rides of each person together, so "show me my rides" still asks only one shard.

"Who rode the farthest this week?" now has to ask all four shards and combine the results, and it's as slow as the slowest of them. So choose the key for the question that you're asked most often, and find another way to answer the rest, such as a table of weekly totals that a job keeps up to date.

## Adding a shard

`user % 4` works until you need a fifth shard. If you divide by five instead, most users belong to a different shard than before, as [Remainders and modulo](/lessons/math-remainders) shows. All of their data has to be copied while people are using the app.

**Consistent hashing** avoids most of that. Imagine a circle, called the **hash ring**. A hash function turns any string into a number that looks random, and that number is a position on the ring. Each shard gets many positions, called **virtual nodes**. Each user gets one, and belongs to the first shard that comes after it. A new shard only takes over the users just before its own positions, and all the others stay where they are.

The example moves 10,000 users from four shards to five, with a remainder and with a ring. `hash` is the hash function, and you don't need to follow how it works:

```ts
function hash(text: string): number {
  let value = 2166136261;
  for (const letter of text) value = Math.imul(value ^ letter.charCodeAt(0), 16777619);
  value = Math.imul(value ^ (value >>> 16), 2246822507);
  value = Math.imul(value ^ (value >>> 13), 3266489909);
  return (value ^ (value >>> 16)) >>> 0;
}

interface VirtualNode {
  position: number;
  shard: string;
}

function ringOf(shards: string[]): VirtualNode[] {
  const nodes = shards.flatMap((shard) =>
    Array.from({ length: 100 }, (_, index) => ({ position: hash(`${shard}/${index}`), shard })),
  );
  return nodes.sort((a, b) => a.position - b.position);
}

function shardOf(user: string, ring: VirtualNode[]): string | undefined {
  const position = hash(user);
  return (ring.find((node) => node.position >= position) ?? ring[0])?.shard;
}

const users = Array.from({ length: 10_000 }, (_, id) => `user-${id}`);
const four = ringOf(['a', 'b', 'c', 'd']);
const five = ringOf(['a', 'b', 'c', 'd', 'e']);

const movedByRemainder = users.filter((user) => hash(user) % 4 !== hash(user) % 5);
const movedByRing = users.filter((user) => shardOf(user, four) !== shardOf(user, five));
console.log('Users who move with a remainder:', movedByRemainder.length);
console.log('Users who move with a ring:', movedByRing.length);
```

```output
Users who move with a remainder: 8050
Users who move with a ring: 2202
```

The new shard should have a fifth of the users in the end, so about 2,000 have to move in any case. The ring comes close to that, and the remainder moves four times as many as necessary.

In this experiment, start with one virtual node for each shard and then add more. Look at how many users move, and at the size of the fullest shard:

```experiment
add-shard
```

With one virtual node, the ring already moves fewer users than the remainder, but the shards end up with very different numbers of them. With many, each shard owns a lot of small parts of the ring instead of one that may be large, so the sizes even out.

Two other methods do the same job:

- **Rendezvous hashing** needs no ring. For each user, hash the user together with the name of each shard, and choose the shard with the highest number.
- **A fixed number of partitions.** Split the data into far more parts than you have servers, for example 1,000, and keep a small table that says which server has which part. A user always stays in the same part. When you add a server, you move some whole parts to it and update the table.

## One very popular key

Even if every shard has the same number of users, one of them can have most of the work. These are the visits to the profiles of four users, one of whom is famous:

```ts
const visits = new Map([
  ['Celebrity', 9000],
  ['Club', 600],
  ['Ana', 200],
  ['Raj', 200],
]);

const total = [...visits.values()].reduce((sum, count) => sum + count, 0);
const highest = Math.max(...visits.values());
console.log(`Visits on the busiest of four shards: at least ${(highest / total) * 100}%`);
```

```output
Visits on the busiest of four shards: at least 90%
```

No hash function helps here, because all of these visits have the same key. It's called a **hot key**. Treat it differently from the others: cache it, give it a shard of its own, or keep several copies and read from any of them.

## Trade-offs

- **Whether you need it yet.** Try what's cheaper first: indexes, a cache, a larger machine, moving old data somewhere else. After sharding, every query that you write has to respect the shards.
- **What one database did for you.** A transaction across two shards is no longer a simple transaction. An email address is hard to keep unique when the users are in four places. Numbering rows 1, 2, 3 doesn't work either, so use random ids.
- **How sure you are about the key.** Changing it means moving everything while people use the app, so look at your most common queries first.
- **How many shards you can look after.** With 20 of them, one has a problem far more often than a single database would, as [Probability](/lessons/math-probability) explains. Each shard needs its own replica.
- **Whether you can split by feature first.** If you move the chat messages to a database of their own, for example, that may be enough for years, and nothing else has to change.

**Try it:** in the second example, give each shard 1 virtual node instead of 100. Print how many users each of the four shards has. Why would you rather have many virtual nodes?

## Explain it

Answer out loud before you open the points: **how would you choose a shard key?**

<details>
<summary>What a good answer covers</summary>

- It should spread the writes evenly. Splitting by date sends all of today's work to one shard.
- It should keep data that's read together on one shard, so that the most common query asks only one.
- Queries that don't use the key have to ask every shard.
- One very popular key can still overload a shard, so handle it separately.
- Changing the key later means moving the data. First check whether an index, a cache or a larger machine is enough.

</details>
