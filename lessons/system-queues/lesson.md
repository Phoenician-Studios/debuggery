> A **message queue** is a component that stores messages from one program until another one is ready to process them, so the sender doesn't have to wait for the work to be done.

Somebody uploads a video, and your site creates three smaller versions of it, which takes 40 seconds. If the request that uploads the video also does this work, the page hangs for 40 seconds, and a restart halfway through loses the work.

With a queue, the request only writes a message that says what has to be done, and responds at once. A second program, called a **worker**, takes the messages from the queue one at a time and does the work. In general, a program that puts messages in a queue is a **producer**, and one that processes them is a **consumer**, so a worker is a consumer. The person sees "We're preparing your video", and the message is still there after a restart. In return, you now have work that can fail when nobody is watching, that can be done twice, and that can pile up. This lesson is about those three.

## When messages pile up

A queue helps with a burst, because work that arrives at noon can wait until the afternoon. It doesn't help if messages keep arriving faster than they're processed. Here 120 videos arrive every minute, and the workers finish 100:

```ts
const arrivingPerMinute = 120;
const donePerMinute = 100;

let waiting = 0;
for (let minute = 1; minute <= 60; minute += 1) {
  waiting += arrivingPerMinute - donePerMinute;
  if (minute % 20 === 0) {
    const wait = waiting / donePerMinute;
    console.log(`After ${minute} minutes: ${waiting} waiting, ${wait} minutes for a new one`);
  }
}
```

```output
After 20 minutes: 400 waiting, 4 minutes for a new one
After 40 minutes: 800 waiting, 8 minutes for a new one
After 60 minutes: 1200 waiting, 12 minutes for a new one
```

There are no errors and no crashes, and every video is processed in the end, so nobody notices until a customer asks. Set an alert on the **age of the oldest message**. A count of 1,200 could be a second of work or a day of it, depending on the queue. "The oldest has waited for 12 minutes" means the same for every queue.

## When a message arrives twice

A worker tells the queue when it has finished a message, which is called an **acknowledgment**. If the queue hears nothing for a while, it assumes that the worker has crashed, and gives the message to another one. That's what you want when a worker crashes halfway. But it can also crash after it did the work and before it said so:

```ts
const queue = ['Email Sam'];
const sent: string[] = [];

function processNext(crashesBeforeAcknowledging: boolean) {
  const [message] = queue;
  if (!message) return;
  sent.push(message);
  if (crashesBeforeAcknowledging) return;
  queue.shift(); // the acknowledgment
}

processNext(true);
processNext(false);
console.log('Done:', sent);
console.log('Left in the queue:', queue.length);
```

```output
Done: [ 'Email Sam', 'Email Sam' ]
Left in the queue: 0
```

Sam gets two emails. If the worker acknowledged the message first and did the work afterward, a crash would mean that Sam gets none. Many queues promise **at-least-once delivery**, which is the first of the two. So give each message an id, and make the work [idempotent](/lessons/system-idempotency): remember which ids are done, and skip a message that comes back. When another service does the work, as with this email, pass the id along if it accepts one.

## When a message never works

One of the videos is broken, and the worker fails every time it opens the file. The queue delivers the message again, and it fails again. In a queue that keeps a strict order, such a **poison message** blocks everything behind it.

So count the attempts. After a few, move the message to a **dead-letter queue**, where a person can look at it:

```ts
interface Job {
  video: string;
  attempts: number;
}

const queue: Job[] = ['beach', 'broken', 'sunset'].map((video) => ({ video, attempts: 0 }));
const deadLetters: Job[] = [];

while (queue.length > 0) {
  const job = queue.shift();
  if (!job) break;
  job.attempts += 1;
  if (job.video !== 'broken') {
    console.log('Processed:', job.video);
  } else if (job.attempts < 3) {
    queue.push(job);
  } else {
    deadLetters.push(job);
  }
}
console.log('In the dead-letter queue:', deadLetters);
```

```output
Processed: beach
Processed: sunset
In the dead-letter queue: [ { video: 'broken', attempts: 3 } ]
```

Messages in a dead-letter queue that nobody looks at are lost, only more slowly. Send an alert when one arrives there, and have a way to put the messages back when the bug is fixed.

## Trade-offs

- **Whether the person needs the result now.** If they do, a queue only makes them wait in another place. Somebody who signs in needs the response at once. A receipt can arrive a minute later.
- **What the person sees.** Their request was accepted, and the work isn't done yet. The page has to say so, and it also has to say when the work has failed.
- **How long the queue may get.** Give it a limit. When it's full, refuse new work, or drop what matters least. Without a limit, you only find out about the problem when the wait is hours long.
- **How many workers you run.** More workers don't always make it faster. If they all wait for the same database, twenty can be slower than ten.
- **Whether the order matters.** Processing all messages strictly in order means one worker at a time. Often the order matters only within one customer or one video, and everything else can run in parallel. [Message ordering](/lessons/system-message-order) explains how.

**Try it:** in the first example, the burst ends after an hour, and 80 videos a minute arrive from then on. How long does it take until the queue is empty?

## Explain it

Answer out loud before you open the points: **when would you put work in a queue, and when not?**

<details>
<summary>What a good answer covers</summary>

- When the person doesn't need the result now, such as an email or a video that has to be converted.
- A queue also absorbs a burst, but it doesn't help when work always arrives faster than it's processed.
- Not when the person needs the result at once, such as when they sign in.
- With at-least-once delivery, a message can arrive twice, so the work has to be idempotent.
- A message that keeps failing goes to a dead-letter queue. Send alerts for that, and for the age of the oldest message.

</details>
