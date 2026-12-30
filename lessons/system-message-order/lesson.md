> **Message ordering** is a guarantee that messages are processed in the order in which they were sent. A queue with several workers doesn't give it to you unless you ask for it.

You turn up your heating from your phone, first to 18 degrees and then to 22. The app shows 22. An hour later the house is cold, and the thermostat is set to 18. Each change was sent as a message, and both arrived. No single part of the system did anything wrong, which is why problems like this take so long to find.

## How the order gets lost

Two workers take messages from the queue at the same time. The one that got "18" needs 40 milliseconds, and the one that got "22" needs 5:

```ts
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let thermostat = 0;

async function handle(degrees: number, ms: number) {
  await pause(ms);
  thermostat = degrees;
  console.log(`A worker sets it to ${degrees}`);
}

await Promise.all([handle(18, 40), handle(22, 5)]);
console.log('The thermostat is at', thermostat);
```

```output
A worker sets it to 22
A worker sets it to 18
The thermostat is at 18
```

A single worker isn't safe either, because of retries. The first message fails, the second one is processed, and then the first is tried again.

## Numbering the changes

If a message contains the whole new value, give each change a number, called a **version**. The receiver ignores every message that isn't newer than what it has:

```ts
interface Change {
  degrees: number;
  version: number;
}

let thermostat: Change = { degrees: 0, version: 0 };

function handle(change: Change) {
  if (change.version <= thermostat.version) {
    console.log(`Version ${change.version}: ignored`);
    return;
  }
  thermostat = change;
  console.log(`Version ${change.version}: set to ${change.degrees}`);
}

handle({ degrees: 22, version: 2 });
handle({ degrees: 18, version: 1 });
handle({ degrees: 22, version: 2 }); // the same message again
console.log('The thermostat is at', thermostat.degrees);
```

```output
Version 2: set to 22
Version 1: ignored
Version 2: ignored
The thermostat is at 22
```

This also takes care of messages that arrive twice, because a copy is never newer. The versions have to come from one place, such as a column in the database that goes up with every change. The time isn't a good replacement. The clocks of two machines can differ by more than the time between two taps.

It works because "set it to 22" makes "set it to 18" irrelevant. If the messages said "2 degrees warmer", ignoring one would give the wrong result. When you can choose, send the new value and not the difference.

## Keeping the order where it matters

Sometimes every message counts, as in a chat. Then you have to process them in order. Doing that for all messages would mean one worker for the whole system. But nobody needs their messages to be in order with those of a stranger.

So split the queue into **partitions**, and choose the partition by a key, such as the id of the chat. Each partition has one worker and keeps its order, and the partitions are processed in parallel. Here five messages from three chats are spread over two partitions:

```ts
const messages = [
  { chat: 1, text: 'Are you coming?' },
  { chat: 2, text: 'Dinner is at 7' },
  { chat: 1, text: 'Never mind, I see you' },
  { chat: 2, text: 'Sorry, at 8' },
  { chat: 3, text: 'Happy birthday!' },
];

const partitions: string[][] = [[], []];
for (const { chat, text } of messages) {
  partitions[chat % partitions.length]?.push(`Chat ${chat}: ${text}`);
}

for (const [index, partition] of partitions.entries()) {
  console.log(`Partition ${index}`);
  for (const message of partition) console.log(`  ${message}`);
}
```

```output
Partition 0
  Chat 2: Dinner is at 7
  Chat 2: Sorry, at 8
Partition 1
  Chat 1: Are you coming?
  Chat 1: Never mind, I see you
  Chat 3: Happy birthday!
```

Every chat is always in the same partition. Chats 1 and 3 share one, which is fine. Kafka uses the word partition, and the FIFO queues of Amazon SQS have message groups, which work in much the same way.

When a message in a partition fails, you have two choices. You can hold up everything behind it until it works, or put it aside and give up the order for that chat. Decide which one it is before it happens.

## Exactly once

A queue can deliver a message in two ways, and they differ in when the worker acknowledges it:

- **At most once:** acknowledge the message, then process it. A crash in between loses it.
- **At least once:** process the message, then acknowledge it. A crash in between repeats it.

There's no third way to deliver a message between two machines. Some products promise **exactly once**, and that's true within the product: it saves the result together with a note of which messages it has processed. The promise ends where your own work begins. If processing a message sends an email, the product can't take that back. What you want is an effect that happens once, and you get it from at-least-once delivery and [idempotent](/lessons/system-idempotency) work.

## Trade-offs

- **Whether you need an order at all.** Ten uploaded photos can be resized in any order. A guarantee that you don't need only makes the system slower.
- **How evenly the key spreads the messages.** One very busy chat fills its partition, and all the chats that share it have to wait. It's the same problem as a hot key in [sharding](/lessons/system-splitting-data).
- **How many partitions you start with.** When you add one, some keys move to another partition, and for a moment the messages of one chat can be in two of them. Start with more than you need, or let the old ones run empty first.
- **What you do about a gap.** With numbers, you can also see that version 3 never arrived. In a chat, wait for it for a moment, and then load the whole chat again.
- **Whether to send the value at all.** A message can also just say that the thermostat has changed, and the receiver then reads the current value. It may arrive late, twice or out of order, and the result is still right. That costs one more request each time.

**Try it:** in the second example, change the messages to "2 degrees warmer" and "4 degrees warmer", and add them up. What goes wrong when one of them is ignored?

## Explain it

Answer out loud before you open the points: **how do you make sure that messages are processed in the right order?**

<details>
<summary>What a good answer covers</summary>

- First ask which messages need an order. Usually it's only those about the same thing, such as one chat.
- Two workers can overtake each other, and a retry can change the order even with a single worker.
- Split the queue into partitions, and choose the partition by a key, such as the id of the chat. Each partition has one worker and keeps its order.
- If a message contains the whole new value, give each change a version, and ignore every message that isn't newer. That takes care of duplicates too.
- Decide what happens when a message fails: hold up everything behind it, or put it aside and give up the order.

</details>
