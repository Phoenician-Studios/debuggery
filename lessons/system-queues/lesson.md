> A **message queue** holds tasks that one program sends until another program, called a worker, is ready to do them. The sender doesn't have to wait for the work.

Someone uploads a video of their holiday, and your site makes three smaller versions of it. That takes 40 seconds. If the upload request does it, the page hangs for 40 seconds, and when the server restarts halfway the work is lost.

So the request only writes down what has to be done, and answers. The note goes into a queue, and a worker takes the notes out one at a time. The person sees "We're getting your video ready", and the work survives a restart.

## A queue buys time

A burst at lunch can wait until the afternoon. But if work keeps arriving faster than it gets done, no queue is long enough.

```ts
const arrivingPerMinute = 120;
const donePerMinute = 100;

let waiting = 0;
for (let minute = 1; minute <= 60; minute += 1) {
  waiting += arrivingPerMinute - donePerMinute;
  if (minute % 20 === 0) {
    const wait = waiting / donePerMinute;
    console.log(`after ${minute} minutes: ${waiting} waiting, a new one waits ${wait} minutes`);
  }
}
```

```output
after 20 minutes: 400 waiting, a new one waits 4 minutes
after 40 minutes: 800 waiting, a new one waits 8 minutes
after 60 minutes: 1200 waiting, a new one waits 12 minutes
```

Nothing here has failed. No errors, no crashes, and every video still gets done. That makes a backlog easy to miss. Set an alert on how old the oldest message is. "1,200 waiting" could be a second's work or a day's, but "the oldest has waited 12 minutes" means the same thing whatever the queue is for.

## Messages arrive more than once

A worker tells the queue when it has finished a message. If the queue hears nothing for a while, it assumes the worker died and gives the message to another one. That's what you want when a worker crashes halfway. But it can also crash after doing the work and before saying so.

```ts
const queue = ['email Sam'];
const sent: string[] = [];

function work(crashBeforeSaying: boolean) {
  const [message] = queue;
  if (!message) return;
  sent.push(message);
  if (crashBeforeSaying) return;
  queue.shift(); // tell the queue it's finished
}

work(true);
work(false);
console.log(sent);
console.log('left in the queue:', queue.length);
```

```output
[ 'email Sam', 'email Sam' ]
left in the queue: 0
```

Sam gets two emails. You could tell the queue first and do the work second, and then a crash means Sam gets none. Most queues promise that a message arrives at least once, and leave the rest to you. So give each message an id and make the work [idempotent](/#/lessons/system-idempotency), so that doing it twice does no harm.

## The message that never works

One video is broken, and the worker crashes every time it opens it. The queue gives it out again, and it crashes again. It's called a poison message, and in a queue that keeps strict order it blocks everything behind it.

Count the tries, and after a few put it somewhere a person can look at it. That place is called a dead letter queue.

```ts
interface Job {
  video: string;
  tries: number;
}
const queue: Job[] = ['beach', 'broken', 'sunset'].map((video) => ({ video, tries: 0 }));
const setAside: Job[] = [];

while (queue.length > 0) {
  const job = queue.shift();
  if (!job) break;
  job.tries += 1;
  if (job.video !== 'broken') {
    console.log(`${job.video} is done`);
  } else if (job.tries < 3) {
    queue.push(job);
  } else {
    setAside.push(job);
  }
}
console.log('set aside:', setAside);
```

```output
beach is done
sunset is done
set aside: [ { video: 'broken', tries: 3 } ]
```

A dead letter queue that nobody looks at is a slower way to lose work. Alert when anything lands in it, and have a way to put messages back once the bug is fixed.

## What to weigh up

- **Does the person need the answer now?** If they do, a queue only makes them wait in a different place. A sign-in can't be queued. A receipt can.
- **You owe them a status.** "Done" becomes "started", so the page has to show that it's still going, and say so when it fails.
- **How long may the queue get?** Give it a limit. When it's full, refuse new work or drop what matters least. An endless queue hides the problem until the wait is hours long.
- **More workers aren't always faster.** If they all wait on the same database, twenty workers can be slower than ten.
- **Order costs speed.** Keeping every message in order means one worker at a time. Usually you only need order within one customer or one video, and the rest can run side by side.

**Try it:** in the first example, the burst ends after an hour and 80 videos a minute arrive from then on. How long until the queue is empty?

## Explain it

Answer out loud before you open the points: **when would you put work in a queue, and when not?**

<details>
<summary>What a good answer covers</summary>

- When the person doesn't need the result now, such as an email or a video that has to be converted.
- A queue also absorbs a burst, but it doesn't help when work always arrives faster than it gets done.
- Not when the person needs the answer at once, such as when they sign in.
- Messages usually arrive at least once, so the work has to be idempotent.
- A message that keeps failing goes to a dead letter queue. Alert on that, and on how old the oldest message is.

</details>
