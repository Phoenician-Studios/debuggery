> **Replication** is keeping copies of a database on several servers. In the usual setup, writes go to one of them, the primary, which passes them on to the others, the replicas.

You rename a playlist and press Save. The page reloads, and the old name is back. You rename it again, reload again, and now it's right. Nothing was lost, and there's no error in the logs.

One database can only answer so many questions, so this site sends its reads to replicas. Passing a change on to them takes a moment, which is called replication lag, and here the page read from a copy that hadn't heard yet.

```ts
const primary = ['Road trip']; // every name the playlist has had, in order
let replicaHas = 1; // how many of those changes have reached the replica

const readPrimary = () => primary.at(-1);
const readReplica = () => primary[replicaHas - 1];

primary.push('Summer 2026');
console.log('primary:', readPrimary());
console.log('replica:', readReplica());

replicaHas = primary.length;
console.log('replica, a moment later:', readReplica());
```

```output
primary: Summer 2026
replica: Road trip
replica, a moment later: Summer 2026
```

The delay is called replication lag. It's usually a few milliseconds, so you won't see it on your laptop. During a big import it can be minutes.

## Seeing your own changes

Most people can't tell that a playlist's name is a second out of date. The person who just changed it can. So the promise to keep is that people see their own changes, which is called **read-your-writes consistency**.

One way is to remember how far the primary had got when someone last saved something. A replica that has got at least that far is safe for them. Otherwise, ask the primary.

```ts
const primary = ['Road trip', 'Summer 2026'];
const replicaHas = 1;

function read(mustInclude: number) {
  if (replicaHas >= mustInclude) return `${primary[replicaHas - 1]} (from the replica)`;
  return `${primary.at(-1)} (from the primary)`;
}

console.log('someone else:', read(0));
console.log('whoever renamed it:', read(2));
```

```output
someone else: Road trip (from the replica)
whoever renamed it: Summer 2026 (from the primary)
```

A simpler version is to send someone's reads to the primary for a few seconds after they save. It's less exact and often good enough. The catch is that you have to guess how long is long enough.

```experiment
read-replica
```

The replica can also be made to wait: the read says which change it needs, and the replica answers once it has it. That keeps the work off the primary, and the person waits instead.

With several replicas there's another surprise. One reload asks a replica that's up to date, and the next asks one that's behind, so a new comment appears and then disappears again. Sending each person to the same replica every time avoids it. Never going back in time like that is called **monotonic reads**.

## What a crash can lose

Replicas are also there for the day the primary dies. One of them takes over, and what it hasn't heard about is gone.

```ts
const savedOnPrimary = ['order 1', 'order 2', 'order 3', 'order 4', 'order 5'];
const customersToldYes = savedOnPrimary.length;

// The primary dies here. The replica had received three of them.
const newPrimary = savedOnPrimary.slice(0, 3);

console.log('customers told yes:', customersToldYes);
console.log('orders that exist:', newPrimary.length);
console.log('lost:', savedOnPrimary.slice(newPrimary.length));
```

```output
customers told yes: 5
orders that exist: 3
lost: [ 'order 4', 'order 5' ]
```

Two customers have a confirmation for an order that doesn't exist. To rule that out, the primary has to wait until a replica has the change before it says yes. That's synchronous replication. Every save then takes as long as the trip to the replica and back, and if that replica is down, saving stops.

Many teams meet in the middle: several replicas, and the primary waits for any one of them. One can be down or slow without holding anything up, and there's always a second copy.

## What to weigh up

- **Do you need replicas for speed at all?** They help with reads. Every save still goes through the one primary, and each replica has to repeat it. Try indexes and a cache first.
- **Which reads can be old?** Search results and other people's profiles can. A balance you're about to spend from can't. Read that from the primary, in the same transaction as the change.
- **What would losing the last second cost?** For page views, nothing, so don't wait for the replica. For payments, wait.
- **Who decides that the primary is dead?** If it was only slow, you now have two primaries, both taking orders. Let a tool built for this handle it, and practice the switch.
- **A replica isn't a backup.** Delete the wrong table, and the replicas delete it too, a few milliseconds later.

**Try it:** in the second example, set `replicaHas` to 2. Who gets sent where now?

## Explain it

Answer out loud before you open the points: **somebody saves a change, reloads the page and sees the old value. What happened?**

<details>
<summary>What a good answer covers</summary>

- The write went to the primary, and the read went to a replica that didn't have the change yet. That's replication lag.
- Nothing is lost, and the next reload may be right.
- Read from the primary for a short time after somebody saves, or only from a replica that has caught up.
- Waiting for a replica on every write, called synchronous replication, also protects against losing data in a crash, and makes every write slower.
- A replica isn't a backup, because it repeats your mistakes too.

</details>
