> A **network partition** is when servers that are all running can't reach each other. The **CAP theorem** says that until it's over, a system can keep its data consistent or answer every request, but not both.

A cooking school takes bookings from two data centers, one on each coast, and each has a copy of everything. A backhoe cuts the cable between them. Both sides are running fine. They just can't hear each other, and each one thinks the other is down.

There's one place left in Saturday's bread class, and someone on each coast wants it.

```ts
type Policy = 'keep selling' | 'stop until we can talk';

function sellLastPlace(policy: Policy) {
  const sold: string[] = [];
  for (const coast of ['east', 'west']) {
    // Neither side can see what the other has sold.
    if (policy === 'keep selling') sold.push(coast);
  }
  return sold;
}

console.log('keep selling:', sellLastPlace('keep selling'));
console.log('stop:', sellLastPlace('stop until we can talk'));
```

```output
keep selling: [ 'east', 'west' ]
stop: []
```

Keep selling, and two people turn up for one place. Stop, and nobody can book, though the place is there and both servers work. No amount of clever code gets you out of it, because neither side can find out what the other one did.

This is the CAP theorem. When the network splits, you can stay correct (consistency) or keep answering (availability), and you have to pick. It's often told as "pick two out of three", which misses the point. You don't get to turn down the split. And while the network works, you can have both.

## Let the bigger half decide

You can do better than stopping everywhere. Put copies in three places, and let a side go on only if it can reach more than half of them. Two halves can't both be more than half, so at most one side keeps going.

```ts
const canGoOn = (reachable: number, copies: number) => reachable > copies / 2;

for (const [here, there] of [
  [1, 1],
  [2, 1],
  [2, 2],
  [3, 2],
] as const) {
  const copies = here + there;
  const answer = (count: number) => (canGoOn(count, copies) ? 'goes on' : 'stops');
  console.log(`${copies} copies: ${here} ${answer(here)}, ${there} ${answer(there)}`);
}
```

```output
2 copies: 1 stops, 1 stops
3 copies: 2 goes on, 1 stops
4 copies: 2 stops, 2 stops
5 copies: 3 goes on, 2 stops
```

With two copies, any split stops both sides, so the second copy doesn't help you keep selling. With four, an even split does the same, and you're no better off than with three. That's why you see threes and fives.

This is called a quorum, and it's what tools such as etcd do for you. The smaller side still has people in front of it, and they get an error. Each change also has to travel to another data center before it's confirmed, every day, and not only when a cable is cut.

## Keep going, and sort it out later

For some data, stopping is the worse mistake. Two people edit a packing list for the same trip, and one of them is on a plane. Both should be able to add things, and the lists get merged when they meet again. How you merge matters.

```ts
const before = ['tent'];
const onThePlane = { items: [...before, 'stove'], savedAt: 10 };
const atHome = { items: [...before, 'map', 'rope'], savedAt: 12 };

const newest = onThePlane.savedAt > atHome.savedAt ? onThePlane : atHome;
console.log('the last one wins:', newest.items);

const everything = new Set([...onThePlane.items, ...atHome.items]);
console.log('keep both:', [...everything]);
```

```output
the last one wins: [ 'tent', 'map', 'rope' ]
keep both: [ 'tent', 'stove', 'map', 'rope' ]
```

"The last one wins" is the default in a lot of products, and it throws the stove away without a word. Keeping both is better here, though it has a catch. If someone at home took the tent off the list, it would come back, because the other copy still has it. So a removal has to be written down as well: "tent, removed". There are ready-made data types that work all of this out, called CRDTs, and shared documents are often built on them.

## What to weigh up

- **Choose for each feature, and not for the whole system.** The class list can be a minute old. The last place can't be sold twice. Both are in the same app.
- **What does being wrong cost?** Ask the people who run the school, because it's their choice. They may prefer to sell the place twice, and give someone a free class next week, over turning people away for an hour. Airlines do that on purpose.
- **A slow network looks just like a cut one.** You only know that no answer came in time. Wait too briefly and you'll see splits that aren't there. Wait too long and people are stuck meanwhile.
- **Tell people which it is.** "We've got your request and we'll confirm by email" is honest, and it lets you keep going without a promise you can't keep.
- **Practice it.** Block the traffic between two copies on a test system and watch. The way back together is where most surprises are.

**Try it:** add a five-copy split of 4 and 1. How many data centers can you lose with five copies, and what do you pay for that every day?

## Explain it

Answer out loud before you open the points: **what does the CAP theorem say?**

<details>
<summary>What a good answer covers</summary>

- When a network partition separates the servers, a system has to choose. It can stay consistent and refuse some requests, or answer all of them and risk being wrong.
- "Pick two out of three" is misleading, because you can't choose to have no partitions.
- While the network works, you can have both.
- With a quorum, only the side that reaches more than half of the copies goes on.
- Choose for each feature: a product list can be out of date, and the last seat can't be sold twice.

</details>
