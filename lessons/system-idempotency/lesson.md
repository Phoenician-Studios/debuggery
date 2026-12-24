> An operation is **idempotent** when doing it several times has the same effect as doing it once. That makes it safe to send a request again when you can't tell whether the first one worked.

You press Book on a campground's page just as your train enters a tunnel. The page says something went wrong. Did you get the spot?

You can't tell, and neither can the code. The request might have been lost on the way there, or it might have worked and only the answer was lost. Both look like a timeout.

```ts
const bookings: string[] = [];

function book(guest: string, answerIsLost: boolean) {
  bookings.push(guest);
  if (answerIsLost) throw new Error('timed out');
}

try {
  book('Mina', true);
} catch {
  book('Mina', false);
}
console.log(bookings);
```

```output
[ 'Mina', 'Mina' ]
```

Never retrying would leave some guests with no booking at all. Retrying books some of them twice. The way out is to make the second request harmless. An operation is idempotent when doing it twice leaves things the same as doing it once.

Some already are. "Cancel booking 12" can run five times, and the booking is still cancelled. "Take one off the free spots" isn't, because each run takes another one.

## Give each attempt the same key

The browser makes up a random key when the booking form opens, and sends that same key with every retry. It's called an **idempotency key**. The server remembers the keys it has handled, along with what it answered.

```ts
const bookings: string[] = [];
const answers = new Map<string, string>();

function book(key: string, guest: string) {
  const earlier = answers.get(key);
  if (earlier) return earlier;
  bookings.push(guest);
  const answer = `Spot ${bookings.length} is yours, ${guest}`;
  answers.set(key, answer);
  return answer;
}

console.log(book('key-a', 'Mina'));
console.log(book('key-a', 'Mina'));
console.log(book('key-b', 'Mina'));
console.log(bookings.length);
```

```output
Spot 1 is yours, Mina
Spot 1 is yours, Mina
Spot 2 is yours, Mina
2
```

The retry gets the first answer back and books nothing. The third call has a new key, so it's a new booking. The key says whether the guest meant it twice, which the server could never work out from the name alone.

## Two copies at the same time

Checking first and saving later leaves a gap. If the guest double-clicks, both requests can check before either has saved.

```ts
const pause = () => new Promise((resolve) => setTimeout(resolve, 5));

async function checkThenSave(used: Set<string>, key: string) {
  const isNew = !used.has(key);
  await pause(); // the trip to the database and back
  if (isNew) used.add(key);
  return isNew ? 'booked' : 'already done';
}

async function claimInOneStep(used: Set<string>, key: string) {
  const isNew = !used.has(key);
  used.add(key);
  await pause();
  return isNew ? 'booked' : 'already done';
}

const first = new Set<string>();
console.log(await Promise.all([checkThenSave(first, 'key-a'), checkThenSave(first, 'key-a')]));
const second = new Set<string>();
console.log(await Promise.all([claimInOneStep(second, 'key-a'), claimInOneStep(second, 'key-a')]));
```

```output
[ 'booked', 'booked' ]
[ 'booked', 'already done' ]
```

With a real database, the one step is an insert into a table where the key has to be unique. The second insert fails, and that failure is your answer.

Claiming first brings its own question: what if the server dies after claiming the key and before booking? Every retry would then be told it's done, and nothing was booked. Save the key and the booking in the same transaction, so there's never one without the other.

## What to weigh up

- **Where the key comes from.** The client has to make it, once for each thing the person means to do. A key made on the server, or a new one for each retry, protects nothing.
- **How long to keep keys.** Longer than anything might retry. A day is common for requests from a browser. A job that can be run again next week needs its keys next week.
- **Same key, different request.** If a key comes back with another date or another guest, that's a bug in the client. Refuse it, or you'll answer the wrong question.
- **While the first is still running.** The second copy can wait, or be told to ask again in a moment. Don't tell it the booking worked, because you don't know that yet.
- **Work that leaves your database.** A transaction can't cover someone else's payment service. Pass the key along to it. Most of them accept one for this very reason.

**Try it:** in the second example, make `book` fail after the guest is added and before the answer is saved. What does a retry do, and what would a transaction change?

## Explain it

Answer out loud before you open the points: **a payment times out and the client sends it again. How do you avoid charging twice?**

<details>
<summary>What a good answer covers</summary>

- The server can't tell from the timeout whether the first request worked, so repeating it has to be harmless.
- The client creates an idempotency key, one for each payment the person means to make, and sends it with every try.
- The server stores the key with the answer, and returns that answer when the key comes back.
- A unique constraint on the key stops two copies that arrive at the same moment.
- Save the key and the result in one transaction, and pass the key on to the payment provider.

</details>
