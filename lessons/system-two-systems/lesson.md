> A **dual write** is one action that has to change two systems, such as a database and a message queue, with no transaction that covers both. If the program stops between the two, they disagree.

A library's website lends out e-books. When someone borrows one, it saves the loan in its database and then sends a message that makes another service email the download link. Once in a while the server is restarted between those two steps.

```ts
function borrow(steps: ('save' | 'send')[]) {
  const done = { save: false, send: false };
  const [first] = steps;
  if (first) done[first] = true;
  // The server is restarted here, so the second step never runs.
  return done;
}

console.log('save, then send:', borrow(['save', 'send']));
console.log('send, then save:', borrow(['send', 'save']));
```

```output
save, then send: { save: true, send: false }
send, then save: { save: false, send: true }
```

Save first, and the reader has a loan and no link. Send first, and they have a link to a book they never borrowed. Swapping the steps only changes which mistake you make. Retrying doesn't settle it either, because after a restart nobody remembers there was something to retry.

A database transaction can't help on its own. It can undo what's in the database, but it can't take back a message or an email.

## Write down the message too

The trick is to turn two systems into one. Save the loan, and in the same transaction save the message you want to send, in a table of its own called an outbox. Either both are saved or neither is. A separate program, the relay, reads the outbox and sends what's in it.

```ts
interface Message {
  id: number;
  text: string;
  sent: boolean;
}
const outbox: Message[] = [];
const loans: string[] = [];

function borrow(book: string) {
  // One transaction, so both of these are saved or neither is.
  loans.push(book);
  outbox.push({ id: outbox.length + 1, text: `link for ${book}`, sent: false });
}

const handled = new Set<number>();
function emailService({ id, text }: Message) {
  if (handled.has(id)) return console.log(`message ${id} again, ignored`);
  handled.add(id);
  console.log(`emailed the ${text}`);
}

function relay(crashAfterSending = false) {
  for (const message of outbox.filter(({ sent }) => !sent)) {
    emailService(message);
    if (crashAfterSending) return;
    message.sent = true;
  }
}

borrow('Dracula');
relay(true);
relay();
console.log('still to send:', outbox.filter(({ sent }) => !sent).length);
```

```output
emailed the link for Dracula
message 1 again, ignored
still to send: 0
```

The relay can crash too, right after sending and before it marks the message as sent. Then it sends the message again. That's a much better problem than a lost one, because you know the answer to it: the receiver keeps the ids it has handled. An outbox and an idempotent receiver belong together.

## When a step can be refused

Sometimes the other system gets a say. Booking a trip takes a train and a hotel from two companies, and the hotel may be full. There's no transaction across both. Instead, every step comes with a way to undo it, and when one fails you undo the ones before it, last one first. That's called a saga.

```ts
interface Step {
  name: string;
  run: () => boolean;
  undo: string;
}

function bookTrip(steps: Step[]) {
  const finished: Step[] = [];
  for (const step of steps) {
    if (step.run()) {
      console.log(`${step.name}: booked`);
      finished.push(step);
      continue;
    }
    console.log(`${step.name}: refused`);
    for (const { undo } of finished.toReversed()) console.log(undo);
    return;
  }
}

bookTrip([
  { name: 'seat', run: () => true, undo: 'give the seat back' },
  { name: 'bike space', run: () => true, undo: 'give the bike space back' },
  { name: 'hotel', run: () => false, undo: 'cancel the hotel' },
]);
```

```output
seat: booked
bike space: booked
hotel: refused
give the bike space back
give the seat back
```

Undoing isn't the same as it never having happened. For a moment the seat was taken, and someone else may have been told the train was full. So put the step most likely to be refused first, and the hardest one to undo last. With payments, many providers let you hold the money first and take it once everything else has worked. Letting go of a hold is much kinder than a refund.

A real saga also has to survive a restart, so it saves each step as it goes. Undoing can fail as well. It needs retries, and a person to turn to when those run out.

## What to weigh up

- **Do you need two systems?** If both pieces of data can live in one database, one transaction beats everything on this page.
- **An outbox makes things a little late.** The email goes out when the relay next looks, often a second or so later. That's fine for an email. It isn't for something the page has to show right away.
- **It's one more thing to run.** The relay needs an alert on the oldest unsent message, and old rows have to be cleared out.
- **Could you check afterwards instead?** A job that compares both systems every hour and reports the differences is simple, and it finds mistakes that nobody planned for. With money, do it as well.
- **Agree on the in-between.** Show "We're confirming your trip" until every step is done, so nobody takes a refusal for a cancelled booking.

**Try it:** in the second example, make `emailService` forget what it has handled. What does the reader see, and would you rather have that than no email at all?
