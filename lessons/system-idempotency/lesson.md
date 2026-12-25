> An operation is **idempotent** when doing it several times has the same effect as doing it once. That makes it safe to send a request again when you can't tell whether the first one worked.

You press Book on the page of a campground just as your train enters a tunnel, and the page says that something went wrong. Did you get the spot? Neither you nor the code can tell. The request may have been lost on the way there. It may also have worked, and only the response was lost. The caller sees a timeout in both cases.

This happens to every request that changes something, and both obvious reactions are wrong. If you never retry, some guests have no booking. If you do, some have two.

## What a retry does

This server saves a booking, and then the connection breaks before the response gets back. The client retries, as [Timeouts and retries](/#/lessons/system-retries) recommends:

```ts
const bookings: string[] = [];

function book(guest: string, responseIsLost: boolean) {
  bookings.push(guest);
  if (responseIsLost) throw new Error('Timed out');
}

try {
  book('Mina', true);
} catch (error) {
  console.log('First attempt:', String(error));
  book('Mina', false);
}
console.log('Bookings:', bookings);
```

```output
First attempt: Error: Timed out
Bookings: [ 'Mina', 'Mina' ]
```

The way out is to make the second request harmless. Some operations already are. You can run "cancel booking 12" five times, and the booking is still canceled. "Reduce the free spots by one" isn't idempotent, because it takes away another spot each time.

## Idempotency keys

The browser creates a random key when the guest opens the booking form, and sends the same key with every attempt. This is called an **idempotency key**. The server remembers which keys it has handled, together with the response:

```ts
const bookings: string[] = [];
const responses = new Map<string, string>();

function book(key: string, guest: string): string {
  const earlier = responses.get(key);
  if (earlier) return earlier;
  bookings.push(guest);
  const response = `Spot ${bookings.length} is yours, ${guest}`;
  responses.set(key, response);
  return response;
}

console.log('First attempt:', book('key-a', 'Mina'));
console.log('Retry:', book('key-a', 'Mina'));
console.log('Another booking:', book('key-b', 'Mina'));
console.log('Number of bookings:', bookings.length);
```

```output
First attempt: Spot 1 is yours, Mina
Retry: Spot 1 is yours, Mina
Another booking: Spot 2 is yours, Mina
Number of bookings: 2
```

The retry gets the first response again and books nothing. The third call has a new key, so it's a new booking. The key tells the server whether the guest wanted two spots, which it could never work out from the name.

## Two requests at the same time

This `book` first looks for the key and saves it afterwards. If the guest double-clicks, two requests can both look before either of them has saved. The example shows that order, and then one that checks and saves in a single step:

```ts
const tripToTheDatabase = () => new Promise((resolve) => setTimeout(resolve, 5));

async function checkThenSave(used: Set<string>, key: string): Promise<string> {
  const isNew = !used.has(key);
  await tripToTheDatabase();
  if (isNew) used.add(key);
  return isNew ? 'booked' : 'already done';
}

async function saveInOneStep(used: Set<string>, key: string): Promise<string> {
  const isNew = !used.has(key);
  used.add(key);
  await tripToTheDatabase();
  return isNew ? 'booked' : 'already done';
}

const first = new Set<string>();
console.log(
  'Check, then save:',
  await Promise.all([checkThenSave(first, 'key-a'), checkThenSave(first, 'key-a')]),
);

const second = new Set<string>();
console.log(
  'Save in one step:',
  await Promise.all([saveInOneStep(second, 'key-a'), saveInOneStep(second, 'key-a')]),
);
```

```output
Check, then save: [ 'booked', 'booked' ]
Save in one step: [ 'booked', 'already done' ]
```

In a database, the single step is an insert into a table with a unique constraint on the key. The second insert fails, and that tells you that the key has been used.

Saving the key first raises another question: what if the server crashes after it saved the key and before it booked the spot? Every retry would hear that it's already done, although nothing was booked. Save the key, the booking and the response in the same transaction, so that there's never one without the others.

## Trade-offs

- **Who creates the key.** It has to be the client, once for each thing that the person wants to do. A key from the server, or a new key for each retry, can't connect the second attempt with the first.
- **How long you keep the keys.** Longer than anybody might retry. Stripe, a payment provider, keeps them for at least 24 hours. A job that somebody may repeat next week needs its keys next week.
- **The same key with a different request.** If a key comes back with another date or another guest, the client has a bug. Refuse the request, because the saved response answers a different question.
- **A retry while the first attempt is still running.** Let it wait, or tell the client to ask again in a moment. Don't say that the booking worked, because you don't know that yet.
- **Work outside your database.** A transaction can't cover the payment service of another company. Send your key along with the payment, because most providers accept one for exactly this reason.

**Try it:** in the second example, make `book` throw an error after the guest is added and before the response is saved. What does a retry do, and what would a transaction change?

## Explain it

Answer out loud before you open the points: **a payment times out and the client sends it again. How do you avoid charging twice?**

<details>
<summary>What a good answer covers</summary>

- The client can't tell from the timeout whether the first request worked, so repeating it has to be harmless.
- The client creates an idempotency key, one for each payment that the person wants to make, and sends it with every attempt.
- The server saves the key with the response, and returns that response when the key comes back.
- A unique constraint on the key stops two requests that arrive at the same moment.
- Save the key and the result in one transaction, and pass the key on to the payment provider.

</details>
