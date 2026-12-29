> A **network partition** is a situation in which servers are running but can't reach each other. The **CAP theorem** says that during a partition, a system can either keep its data consistent or respond to every request, but not both.

A cooking school takes bookings in two data centers, one on each coast, and each has a copy of all the data. Somebody digs through the cable between them. Both sides keep running, and each one thinks that the other is down. There's one place left in Saturday's bread class, and somebody on each coast wants it.

Partitions don't happen often. When one does, your system makes a decision that you may never have discussed with anybody, so it's worth making it in advance.

## The choice

Each side has two options, and both are bad:

```ts
type Policy = 'keep selling' | 'stop selling';

function buyersOfTheLastPlace(policy: Policy): string[] {
  const buyers: string[] = [];
  for (const coast of ['east', 'west']) {
    // Neither side can see what the other one has sold.
    if (policy === 'keep selling') buyers.push(coast);
  }
  return buyers;
}

console.log('Both keep selling, sold to:', buyersOfTheLastPlace('keep selling'));
console.log('Both stop selling, sold to:', buyersOfTheLastPlace('stop selling'));
```

```output
Both keep selling, sold to: [ 'east', 'west' ]
Both stop selling, sold to: []
```

If both sides keep selling, two people come for one place. If both stop, nobody can book, although the place is there and the servers work. No code can avoid this, because neither side can find out what the other one did.

That's the CAP theorem. During a partition (P), a system can stay correct, which is called consistency (C), or keep responding, which is called availability (A). It's often summarized as "pick two out of three", and that's misleading. You can't choose to have no partitions, and while the network works, you can have both of the others.

## A majority decides

You can do better than stopping everywhere. Keep more than two copies, and let a side continue only if it can reach more than half of them, itself included. Two sides can't both have more than half, so at most one of them continues. This group is called a **quorum**:

```ts
const canContinue = (reachable: number, copies: number) => reachable > copies / 2;

for (const [left, right] of [
  [1, 1],
  [2, 1],
  [2, 2],
  [3, 2],
] as const) {
  const copies = left + right;
  const describe = (count: number) =>
    `the side with ${count} ${canContinue(count, copies) ? 'continues' : 'stops'}`;
  console.log(`${copies} copies: ${describe(left)}, ${describe(right)}`);
}
```

```output
2 copies: the side with 1 stops, the side with 1 stops
3 copies: the side with 2 continues, the side with 1 stops
4 copies: the side with 2 stops, the side with 2 stops
5 copies: the side with 3 continues, the side with 2 stops
```

With two copies, every partition stops both sides, so the second copy doesn't help you to keep selling. With four, an even split does the same, and you're no better off than with three. That's why such systems run an odd number of copies, often three or five. Tools such as etcd and ZooKeeper work like this.

The side that stops still has customers, and they get an error. And every change has to reach more than half of the copies before it's confirmed, which takes time on all the days when no cable is cut.

## Continue, and merge later

For some data, stopping is the worse choice. Two people edit the packing list for the same trip, and one of them is on a plane. Both should be able to add things, and the two lists are merged when they can reach each other again. How you merge them makes a difference:

```ts
const before = ['tent'];
const onThePlane = { items: [...before, 'stove'], savedAt: 10 };
const atHome = { items: [...before, 'map', 'rope'], savedAt: 12 };

const newest = onThePlane.savedAt > atHome.savedAt ? onThePlane : atHome;
console.log('Keep the last version:', newest.items);

const all = new Set([...onThePlane.items, ...atHome.items]);
console.log('Keep the items of both:', [...all]);
```

```output
Keep the last version: [ 'tent', 'map', 'rope' ]
Keep the items of both: [ 'tent', 'stove', 'map', 'rope' ]
```

The first way is called **last write wins**, and many products do it by default. It throws away the stove without telling anybody.

Keeping the items of both is better here, and it has a problem too. If the person at home removes the tent, it comes back, because the other list still has it. So you have to store the removal as well: "tent, removed". There are data types that handle all of this, called **CRDTs** (conflict-free replicated data types), and shared documents are often built on them.

## Trade-offs

- **Choose for each feature.** The list of classes can be a minute old. The last place can't be sold twice. Both are in the same app, and they can behave differently.
- **What a mistake costs.** Ask the people who run the school, because it's their decision. They may prefer selling a place twice now and then, and offering somebody a free class, to turning everybody away for an hour. Airlines overbook their flights on purpose.
- **How long you wait.** A slow network looks the same as a broken one. You only know that no response came in time. If you wait too briefly, you see partitions that aren't there. If you wait too long, people are stuck in the meantime.
- **What you tell people.** "We've received your request and will confirm it by email" is honest, and it lets you continue without a promise that you may have to break.
- **Whether you've practiced it.** Block the traffic between two copies in a test system and see what happens. Pay attention to the moment when they can reach each other again, because that's when the copies have to agree.

**Try it:** in the second example, add five copies that are split into 4 and 1. How many data centers can you lose with five copies, and what does that cost you on every other day?

## Explain it

Answer out loud before you open the points: **what does the CAP theorem say?**

<details>
<summary>What a good answer covers</summary>

- When a network partition separates the servers, a system has to choose. It can stay consistent and refuse some requests, or respond to all of them and risk being wrong.
- "Pick two out of three" is misleading, because you can't choose to have no partitions.
- While the network works, you can have both.
- With a quorum, only the side that reaches more than half of the copies continues.
- Choose for each feature: a product list can be out of date, and the last seat can't be sold twice.

</details>
