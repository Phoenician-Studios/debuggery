> **Message ordering** is the guarantee that messages are handled in the order they were sent. A queue with several workers doesn't give it to you unless you arrange for it.

You turn your heating up from your phone: 18 degrees, no, 22. The app shows 22. An hour later the house is cold, and the thermostat says 18.

Each change was sent as a message, and two workers were taking messages from the queue. The one that got "18" was a little slower.

```ts
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let thermostat = 0;

async function handle(degrees: number, ms: number) {
  await pause(ms);
  thermostat = degrees;
  console.log('set to', degrees);
}

await Promise.all([handle(18, 40), handle(22, 5)]);
console.log('the thermostat ends at', thermostat);
```

```output
set to 22
set to 18
the thermostat ends at 18
```

Both messages arrived once and both were handled correctly. The order was lost the moment there were two workers. A retry does the same with only one: the first message fails, the second goes through, and then the first is tried again.

## Number the changes

If a message carries the whole new value, give each change a number, and ignore any that's older than what you have.

```ts
let thermostat = { degrees: 0, change: 0 };

function handle(message: { degrees: number; change: number }) {
  if (message.change <= thermostat.change) {
    console.log(`change ${message.change} is old news`);
    return;
  }
  thermostat = message;
  console.log(`set to ${message.degrees}`);
}

handle({ degrees: 22, change: 2 });
handle({ degrees: 18, change: 1 });
handle({ degrees: 22, change: 2 });
console.log(thermostat);
```

```output
set to 22
change 1 is old news
change 2 is old news
{ degrees: 22, change: 2 }
```

This takes care of repeated messages as well, because a copy is never newer. The number should come from one place that counts, such as a column in the database that goes up with every change. Don't use the time from two different machines. Their clocks can disagree by more than the gap between two taps.

It only works because "set it to 22" makes "set it to 18" pointless. If the message says "one degree warmer", skipping one gives the wrong answer. When you can choose, send what the value is now, and not how it changed.

## Keep order where it matters

Sometimes every message counts, as with the lines of a chat. Then they have to be handled in order. Doing that for all messages means one worker for everything. But nobody needs your messages in order with a stranger's.

So put messages into lanes, and pick the lane by a key, such as the number of the chat. Each lane has one worker and keeps its order, and the lanes run side by side.

```ts
const messages = [
  { chat: 1, text: 'Are you coming?' },
  { chat: 2, text: 'Dinner is at 7' },
  { chat: 1, text: 'Never mind, I see you' },
  { chat: 2, text: 'Sorry, at 8' },
  { chat: 3, text: 'Happy birthday!' },
];
const lanes: string[][] = [[], []];
for (const { chat, text } of messages) {
  lanes[chat % lanes.length]?.push(`chat ${chat}: ${text}`);
}
for (const [index, lane] of lanes.entries()) console.log(`lane ${index}:`, lane);
```

```output
lane 0: [ 'chat 2: Dinner is at 7', 'chat 2: Sorry, at 8' ]
lane 1: [
  'chat 1: Are you coming?',
  'chat 1: Never mind, I see you',
  'chat 3: Happy birthday!'
]
```

Kafka calls these lanes partitions, and other queues have message groups, which work much the same way. A chat always goes to the same lane, and chats 1 and 3 share one, which is fine.

There's a price. When a message in a lane fails, you either hold up everything behind it until it works, or set it aside and give up the order. Decide which before it happens.

## "Exactly once"

Between two machines, a message can be delivered at most once (say it's done, then do it) or at least once (do it, then say it's done). A crash in between loses the message in the first case and repeats it in the second. There's no third way to deliver it.

Some products promise exactly once, and it's true inside them. They remember what they've handled and save that together with the result. The promise ends where your own work begins. If handling a message sends an email, the product can't unsend it. What you want is for the effect to happen once, and you get that from at least once plus idempotent work.

## What to weigh up

- **Do you need order at all?** Ten uploaded photos can be resized in any order. Asking for order you don't need costs speed.
- **How good is the key?** One very busy chat fills its lane, and everyone who shares that lane waits. It's the same problem as a popular key in a split database.
- **Adding lanes moves keys.** For a moment, one chat's messages can be in two lanes. Pick more lanes than you need at the start, or let the old ones run empty first.
- **Watch for gaps.** With numbers you can also see that change 3 never came. For the lines of a chat, wait a moment for it, then fetch the whole chat again.
- **Send the news, or send "look again"?** A message that only says "the thermostat changed" can arrive late, twice or out of order, and the receiver still reads the right value. It costs one more request each time.

**Try it:** in the second example, change the messages to "2 warmer" and "4 warmer" and add them up. What goes wrong when one is skipped?
