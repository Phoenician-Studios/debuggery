> A **consistency model** is a promise about what a read can return when data is kept in more than one place, such as whether it always includes the latest write.

A school collects money for a trip, and a page shows the total. Ana gives 15 dollars, and the page says 90. She reloads, and it says 50. Has her money gone?

It hasn't. The total is kept on three servers. New gifts are saved on the first one, the primary, and passed on to the others a moment later. Ana's second visit was answered by a server that hadn't heard yet. Whether that's a bug depends on what the page promised, and most teams never said.

The common promises have names. Here they are on this page, from the strongest to the weakest.

```ts
const totals = [50, 75, 90, 120]; // after each gift, in order
const primaryHas = 4;
const copiesHave = [3, 1]; // how many gifts each copy knows about
const anaGave = 3; // hers was the third
const anaSaw = 3; // the page has shown her three

function canShow(needs: number) {
  const enough = [primaryHas, ...copiesHave].filter((has) => has >= needs);
  return enough.map((has) => totals[has - 1]).join(' or ');
}

console.log('strong:', canShow(primaryHas));
console.log('read-your-writes:', canShow(anaGave));
console.log('monotonic reads:', canShow(anaSaw));
console.log('eventual:', canShow(1));
```

```output
strong: 120
read-your-writes: 120 or 90
monotonic reads: 120 or 90
eventual: 120 or 90 or 50
```

- **Strong consistency**: every read includes the latest write that finished. It looks as if there were only one copy. The exact name for it is **linearizability**.
- **Read-your-writes**: you always see your own changes. Other people's may come later.
- **Monotonic reads**: you never go back in time. Once you've seen 90, you won't see 50.
- **Eventual consistency**: when nothing new is written, all copies agree in the end. It doesn't say when, or what you see until then.

Read-your-writes and monotonic reads give the same numbers here, because Ana has seen her own gift. A visitor who gave nothing and has seen 90 only has the second promise.

The two in the middle are what people notice. Both belong to the **session guarantees**, which hold for one person's visit. They're much cheaper than strong consistency. [Replication](/#/lessons/system-replicas) shows ways to keep them.

## What it costs on a good day

To promise that a read is never old, the servers have to talk to each other first, for each write or for each read. That takes time even when nothing is broken.

```ts
const roundTrips = [1, 40, 90]; // milliseconds to each server, nearest first

for (const [write, read] of [
  [1, 1],
  [2, 2],
  [3, 1],
] as const) {
  const overlap = write + read > roundTrips.length;
  console.log(
    `write waits for ${write} (${roundTrips[write - 1]} ms), read asks ${read} (${roundTrips[read - 1]} ms):`,
    overlap ? 'the read meets the latest write' : 'the read can miss it',
  );
}
```

```output
write waits for 1 (1 ms), read asks 1 (1 ms): the read can miss it
write waits for 2 (40 ms), read asks 2 (40 ms): the read meets the latest write
write waits for 3 (90 ms), read asks 1 (1 ms): the read meets the latest write
```

With three servers, writing to two and reading from two means at least one server is in both groups, so the read finds the newest value. These groups are called **quorums**, and the rule is written W + R > N. You choose who waits, the writer or the reader. If neither waits, reads can be old.

The rule alone isn't quite strong consistency. A write that has reached only some of the servers can show up in one read and be missing from the next. Databases that promise strong consistency do more work to rule that out.

## CAP, and the rest of the time

The [CAP theorem](/#/lessons/system-network-split) is about the bad day. When servers can't reach each other, you give up either consistency or availability. **PACELC** adds the ordinary day to it: if there's a partition (P), choose availability or consistency (A or C), else (E), choose latency or consistency (L or C). Partitions are rare. The second choice is made on every request.

The C in CAP means strong consistency: every read sees the latest write. The C in [ACID](/#/lessons/db-constraints) is something else. It means a transaction leaves the data valid by your own rules, such as no gift without a giver. A database on a single server can have the second without ever facing the first.

## Choose for each read

The same page can make several promises.

- The total for visitors can be **eventual**. Nobody is hurt by a number that's a second old.
- "Thank you, Ana" needs **read-your-writes**, or she'll give twice.
- Closing the collection when it reaches the goal needs **strong** consistency. That check should run on the primary, in the same transaction that closes it.

## What to weigh up

- **What happens if this read is old?** Ask it for each screen. If the answer is "nothing", take the cheap one. If somebody loses money or a seat, don't.
- **How old is old?** "Eventual" has no number in it. Measure how far the copies are behind, and alert when it's more than people would accept.
- **Reading isn't deciding.** Even a strong read can be out of date by the time you act on it. If you read and then write, do both in one transaction, or make the write check again. [Lost updates](/#/lessons/db-lost-updates) shows what happens otherwise.
- **Check the default.** Some databases read from any copy unless you ask for more. DynamoDB's reads are eventually consistent by default, and you ask for a strong one with each request.
- **A cache is a copy too.** Putting one in front of a strongly consistent database makes the reads eventual again, at best. A copy that nobody clears stays wrong until it expires.

**Try it:** in the first example, let Ana have seen 120. Which servers may answer her now, and what happens if the primary is down?

## Explain it

Answer out loud before you open the points: **what's the difference between strong and eventual consistency, and when is eventual fine?**

<details>
<summary>What a good answer covers</summary>

- Strong: every read includes the latest finished write, as if there were one copy.
- Eventual: the copies agree in the end, and until then a read can be old.
- In between: read-your-writes and monotonic reads, which are what people notice.
- Strong costs waiting on every request. While servers can't reach each other, some requests get no answer.
- Eventual is fine where an old value harms nobody, such as a count of views. It isn't for the last seat.
- The choice is made for each read, and not once for the whole system.

</details>
