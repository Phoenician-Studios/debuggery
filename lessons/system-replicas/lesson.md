> **Replication** is the process of keeping copies of a database on several servers. In a common setup, one server takes all the writes. It's called the **primary**, and it passes them on to the others, which are called **replicas**.

Replicas solve two problems. They answer reads, so the primary has less to do, and one of them can take over when the primary fails. Both have a catch that comes from the same fact: a change takes a moment to reach the copies. During that moment, a reader can see old data, and a crash can lose new data.

## Reading old data

You rename a playlist and press Save. The page reloads and shows the old name. You reload again, and now it's right. Nothing was lost, and the logs contain no error.

This site sends its reads to a replica. The page asked for the name before the change had arrived there:

```ts
const primary = ['Road trip']; // every name the playlist has had, in order
let changesOnReplica = 1;

const readPrimary = () => primary.at(-1);
const readReplica = () => primary[changesOnReplica - 1];

primary.push('Summer 2026');
console.log('On the primary:', readPrimary());
console.log('On the replica:', readReplica());

changesOnReplica = primary.length;
console.log('On the replica, a moment later:', readReplica());
```

```output
On the primary: Summer 2026
On the replica: Road trip
On the replica, a moment later: Summer 2026
```

The delay is called **replication lag**. It's typically less than a second, so you can use the site for a long time without noticing it. While the database is busy with a large import, it can grow to minutes.

## Seeing your own changes

Other people can't tell that the name of a playlist is a second old. The person who has just changed it can. So the promise to keep is that people always see their own changes, which is called **read-your-writes consistency**.

One way is to remember how many changes the primary had when somebody last saved something. A replica that has at least as many is safe for that person. If it doesn't, ask the primary:

```ts
const primary = ['Road trip', 'Summer 2026'];
const changesOnReplica = 1;

function read(changesNeeded: number): string {
  if (changesOnReplica >= changesNeeded)
    return `${primary[changesOnReplica - 1]}, from the replica`;
  return `${primary.at(-1)}, from the primary`;
}

console.log('Somebody else sees:', read(0));
console.log('The person who renamed it sees:', read(2));
```

```output
Somebody else sees: Road trip, from the replica
The person who renamed it sees: Summer 2026, from the primary
```

There are two other ways:

- **Read from the primary for a few seconds** after somebody saves something. It's simpler and often good enough. You have to guess how many seconds are enough.
- **Let the replica wait.** The read says which change it needs, and the replica responds once it has it. That keeps the work off the primary, and the person waits instead.

Compare them in this experiment. Increase the replication lag, and see how many people miss their own change and how much work the primary gets:

```experiment
read-replica
```

With several replicas, there's another problem. One request goes to a replica that's up to date, and the next one to a replica that's behind, so a new comment appears and then disappears again. If you send each person to the same replica every time, it only happens when that replica fails and they move to another. The promise that nobody goes back in time is called **monotonic reads**.

## What a crash can lose

When the primary fails, a replica takes over, which is called a **failover**. Changes that hadn't reached the replica are gone. In this example, a shop has confirmed five orders, and the replica had received three of them:

```ts
const confirmed = ['order 1', 'order 2', 'order 3', 'order 4', 'order 5'];

// The primary fails here, and the replica becomes the new primary.
const onReplica = confirmed.slice(0, 3);

console.log('Orders that were confirmed:', confirmed.length);
console.log('Orders on the new primary:', onReplica.length);
console.log('Lost:', confirmed.slice(onReplica.length));
```

```output
Orders that were confirmed: 5
Orders on the new primary: 3
Lost: [ 'order 4', 'order 5' ]
```

Two customers have a confirmation for an order that doesn't exist. This can happen with **asynchronous replication**, where the primary confirms a change before the replicas have it.

With **synchronous replication**, the primary waits until a replica has the change, and confirms it only then. Every write then has to wait for the round trip to the replica. If that replica is down, nothing can be saved. A common compromise is to run several replicas and wait for any one of them. One of them can then be down or slow without stopping anything, and there's always a second copy.

## Trade-offs

- **Whether you need replicas for speed.** They only help with reads. Every write still goes through the primary, and each replica has to repeat it. An index or a cache may be enough, and both are easier to run.
- **Which reads may be old.** Search results and other people's profiles may be. The balance of an account that you're about to take money from may not. Read that from the primary, and lock the row until the money is taken, as [Lost updates](/lessons/db-lost-updates) shows.
- **What it would cost to lose the last second.** For page views, nothing, so don't wait for the replica. For payments, wait.
- **Who decides that the primary has failed.** If it was only slow, you now have two servers that both accept orders, which is called **split brain**. Use a tool that's made for this, and practice the failover before you need it.
- **Whether you have a backup.** A replica isn't one. If somebody deletes the wrong table, the replicas delete it too, a few milliseconds later.

**Try it:** in the second example, set `changesOnReplica` to 2. Which server does each person read from now?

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
