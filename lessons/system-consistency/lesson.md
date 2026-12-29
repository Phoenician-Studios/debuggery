> A **consistency model** is a promise about what a read can return when data is kept in more than one place, such as whether it always includes the latest write.

A school collects money for a trip, and a page shows the total. Ana gives 15 dollars, and the page says 90. She reloads it, and it says 50. Is her money gone?

It isn't. The total is stored on three servers. The primary takes the gifts, and passes them on to two copies a moment later. Ana's second request was handled by a copy that hadn't received her gift yet. Whether that's a bug depends on what the page promises, and many teams have never said. The names in this lesson let you say it, and choose the cheapest promise that's good enough.

## The common promises

These are the servers in the moment when Ana reloads. The primary has four gifts, one copy has three, and the other has one. For each promise, the example lists the totals that Ana might see:

```ts
const totals = [50, 75, 90, 120]; // after each gift
const giftsOn = [4, 3, 1]; // the primary and the two copies
const latest = 4;
const givenByAna = 3; // hers was the third gift
const seenByAna = 3; // the page has already shown her three

function possibleTotals(giftsNeeded: number): string {
  const upToDate = giftsOn.filter((gifts) => gifts >= giftsNeeded);
  return upToDate.map((gifts) => totals[gifts - 1]).join(' or ');
}

console.log('Strong consistency:', possibleTotals(latest));
console.log('Read-your-writes:', possibleTotals(givenByAna));
console.log('Monotonic reads:', possibleTotals(seenByAna));
console.log('Eventual consistency:', possibleTotals(1));
```

```output
Strong consistency: 120
Read-your-writes: 120 or 90
Monotonic reads: 120 or 90
Eventual consistency: 120 or 90 or 50
```

From the strongest to the weakest:

- **Strong consistency:** every read includes the latest write that has finished, as if there were only one copy. The exact term is **linearizability**.
- **Read-your-writes:** you always see your own changes. Other people's may appear later.
- **Monotonic reads:** you never go back in time. Once you've seen 90, you won't see 50.
- **Eventual consistency:** when nobody writes anymore, all copies agree in the end. It doesn't say when, or what you see until then.

The two in the middle allow the same totals here, because Ana has seen her own gift. For a visitor who gave nothing and has seen 90, only monotonic reads rules out the 50.

These two are what people notice, and they're much cheaper than strong consistency. They're called **session guarantees**, because they hold for one person's visit. [Replication](/lessons/system-replicas) shows how to keep them.

## What strong consistency costs

The simplest way to get a strong read is the one in the example: ask the primary and nobody else. But then the copies don't help with those reads, people far away from the primary wait longer, and while it's down, nobody can read or write. If a copy then takes over, the writes that hadn't reached it are gone.

To keep every write when a server fails, the writer has to wait until more than one server has the change. That takes time even when nothing is broken. Here there are three servers, and the time to reach each of them is 1, 40 and 90 milliseconds. The writer waits until some of them have the change, and the reader asks some of them and takes the newest value:

```ts
const responseTimes = [1, 40, 90]; // ms, nearest server first

for (const [writes, reads] of [
  [1, 1],
  [2, 2],
  [3, 1],
] as const) {
  const overlap = writes + reads > responseTimes.length;
  console.log(`Write to ${writes}, read from ${reads}`);
  console.log(`  A write takes ${responseTimes[writes - 1]} ms`);
  console.log(`  A read takes ${responseTimes[reads - 1]} ms`);
  console.log(`  The read finds the latest write: ${overlap ? 'always' : 'not always'}`);
}
```

```output
Write to 1, read from 1
  A write takes 1 ms
  A read takes 1 ms
  The read finds the latest write: not always
Write to 2, read from 2
  A write takes 40 ms
  A read takes 40 ms
  The read finds the latest write: always
Write to 3, read from 1
  A write takes 90 ms
  A read takes 1 ms
  The read finds the latest write: always
```

If you write to two of three servers and read from two, at least one server is in both groups, so the read finds the newest value. Such a group is called a **quorum**, and the rule is written W + R > N. You choose who waits, the writer or the reader. If neither does, reads can be old.

This rule isn't quite the same as strong consistency. While a write has reached only some of the servers, one read can find it and the next one can miss it. Databases that promise strong consistency do additional work to prevent that.

## CAP, PACELC and ACID

These three are easy to mix up:

- The [CAP theorem](/lessons/system-network-split) is about the rare moment when servers can't reach each other, called a partition. You then have to give up either consistency or availability. The C stands for strong consistency.
- **PACELC** adds what happens the rest of the time. If there's a partition (P), choose availability or consistency (A or C). Else (E), choose latency or consistency (L or C). You make the second choice on every request.
- The C in [ACID](/lessons/db-transactions) means something else: a transaction leaves the data valid by your own rules, such as no gift without a giver. A database on a single server can promise that without ever thinking about copies.

## Choosing for each read

You don't have to choose one promise for the whole system. This page needs three:

- The total for visitors can be **eventual**, because nobody is harmed by a number that's a second old.
- "Thank you, Ana" needs **read-your-writes**. Otherwise she thinks that it didn't work, and gives twice.
- Closing the collection when it reaches the goal needs **strong** consistency. Check the total on the primary, and lock the row while you do, or another gift can arrive between the check and the change.

## Trade-offs

- **What an old value would do.** Ask that for each screen. If the answer is "nothing", take the cheapest promise. If somebody could lose money or a seat, don't.
- **How old it may be.** "Eventual" doesn't contain a number. Measure how far the copies are behind, and send an alert when it's more than people would accept.
- **Whether you're reading or deciding.** Even a strong read can be out of date by the time you act on it. If you read a value and then write, a transaction alone doesn't help. Lock the row while you decide, with `select ... for update`, or let the write check the value again. [Lost updates](/lessons/db-lost-updates) shows both.
- **What your database does by default.** Some read from any copy unless you ask for more. In DynamoDB, reads are eventually consistent by default, and you request a strong one each time.
- **Whether there's a cache.** A cache is a copy too. In front of a strongly consistent database, it makes your reads eventual at best, and a copy that nobody deletes stays wrong until it expires.

**Try it:** in the first example, suppose that Ana has already seen 120. Which servers may handle her next request, and what happens if the primary is down?

## Explain it

Answer out loud before you open the points: **what's the difference between strong and eventual consistency, and when is eventual fine?**

<details>
<summary>What a good answer covers</summary>

- Strong: every read includes the latest finished write, as if there were one copy.
- Eventual: the copies agree in the end, and until then a read can be old.
- In between: read-your-writes and monotonic reads, which are what people notice.
- With strong consistency, every read goes to the primary, or requests wait for several servers. While the servers can't reach each other, some requests get no response.
- Eventual is fine where an old value harms nobody, such as a count of views. It isn't for the last seat.
- You choose for each read, and don't have to choose once for the whole system.

</details>
