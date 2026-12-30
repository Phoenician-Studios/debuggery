> A **dual write** is an operation that has to change two systems, such as a database and a message queue, without a transaction that covers both. If the program stops between the two, they disagree.

A library lends e-books on its website. When somebody borrows one, the site saves the loan in its database. Then it sends a message to another service, which emails the download link. The code looks harmless and works in every test. Once in a while, though, the server restarts between those two steps, and a transaction in the database can't help, because it has no control over the message.

## Changing the order doesn't help

This runs the two steps in both orders, and the server restarts after the first one:

```ts
type Step = 'save' | 'send';

function borrow([first]: [Step, Step]): string {
  const done = { save: false, send: false };
  done[first] = true;
  // The server restarts here, so the second step never runs.
  return `loan saved: ${done.save}, message sent: ${done.send}`;
}

console.log('Save first:', borrow(['save', 'send']));
console.log('Send first:', borrow(['send', 'save']));
```

```output
Save first: loan saved: true, message sent: false
Send first: loan saved: false, message sent: true
```

If you save first, some readers have a loan and no link. If you send first, some have a link to a book that they never borrowed. A retry doesn't solve it either. After the restart, nothing remembers that there was something to retry.

## The outbox pattern

The solution is to write to one system only. In the same transaction as the loan, save the message that you want to send, in a table called the **outbox**. Either both are saved or neither is. A separate program, called the **relay**, reads that table and sends the messages.

The relay can crash too, right after it has sent a message and before it marks it as sent. The example does that once:

```ts
interface Message {
  id: number;
  text: string;
  sent: boolean;
}

const loans: string[] = [];
const outbox: Message[] = [];

function borrow(book: string) {
  // One transaction, so both of these are saved or neither is.
  loans.push(book);
  outbox.push({ id: outbox.length + 1, text: `link for ${book}`, sent: false });
}

const handled = new Set<number>();
function emailService({ id, text }: Message) {
  if (handled.has(id)) return console.log(`Message ${id} again: ignored`);
  console.log(`Message ${id}: emailed the ${text}`);
  handled.add(id);
}

const unsent = () => outbox.filter(({ sent }) => !sent);
function relay(crashesAfterSending: boolean) {
  for (const message of unsent()) {
    emailService(message);
    if (crashesAfterSending) return;
    message.sent = true;
  }
}

borrow('Dracula');
relay(true);
relay(false);
console.log('Messages left to send:', unsent().length);
```

```output
Message 1: emailed the link for Dracula
Message 1 again: ignored
Messages left to send: 0
```

After the crash, the relay sends the message a second time. That's a much smaller problem than a lost message, because the receiver can solve it: it remembers the ids of the messages that it has handled. An outbox therefore always needs an [idempotent](/lessons/system-idempotency) receiver.

The receiver can crash as well, between its work and saving the id. If both are changes in its own database, save them in one transaction. An email can't be part of a transaction, so this service sends it first and saves the id afterward. A crash in between then means a second email, and not a lost one. If the email provider accepts an idempotency key, pass the id along, and it sends only one.

## When a step can be refused

An outbox makes sure that the other system hears about a change. Sometimes that system can also say no. A trip needs a train and a hotel from two companies, and the hotel may be full. No transaction covers both companies.

The pattern for this is called a **saga**. Every step comes with a second one that undoes it, called a **compensating action**. When a step is refused, you undo the ones before it, starting with the last:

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
    for (const { undo } of finished.toReversed()) console.log(`  ${undo}`);
    return;
  }
}

bookTrip([
  { name: 'Seat', run: () => true, undo: 'Give the seat back' },
  { name: 'Bike space', run: () => true, undo: 'Give the bike space back' },
  { name: 'Hotel', run: () => false, undo: 'Cancel the hotel' },
]);
```

```output
Seat: booked
Bike space: booked
Hotel: refused
  Give the bike space back
  Give the seat back
```

Undoing a step isn't the same as if it had never happened. The seat was taken for a moment, and somebody else may have read that the train is full. So put the step that's most likely to be refused first, and the one that's hardest to undo last. With payments, many providers let you reserve the money and collect it once everything else has worked. Releasing a reservation is much easier on your customers than a refund.

A real saga also has to survive a restart, so it saves its progress after each step. It can still crash after a company has confirmed a booking and before that is saved. So send an idempotency key with each booking, or the next attempt books a second seat. An undo can fail as well. It needs retries, and a person who takes over when those don't help.

## Trade-offs

- **Whether you need two systems.** If both pieces of data fit in one database, a single transaction is simpler than everything on this page.
- **How soon the message has to go out.** With an outbox, it waits until the relay looks the next time, which is often about a second. That's fine for an email, and not for something that the page has to show at once.
- **What you have to run.** The relay is one more program. It needs an alert for the age of the oldest unsent message, and somebody has to delete old rows.
- **Whether you compare afterward.** A job that compares both systems every hour and reports the differences is simple, and it finds mistakes that nobody planned for. Where money is involved, run one in addition.
- **What people see in between.** Show "We're confirming your trip" until every step is done. If you show it as booked and the hotel then refuses, people think that you canceled their trip.

**Try it:** in the second example, let `emailService` forget which messages it has handled. What does the reader get now, and is that better than no email at all?

## Explain it

Answer out loud before you open the points: **your service saves an order in its database, and then sends a message about it to another service. What can go wrong, and how do you prevent it?**

<details>
<summary>What a good answer covers</summary>

- This is a dual write. If the server stops between the two steps, the order is saved and the message is never sent.
- Sending the message first only changes the mistake: then there can be a message about an order that doesn't exist.
- With the outbox pattern, you save the message in a table of the same database, in the same transaction as the order. A separate program reads the table and sends the messages.
- That program can crash after sending and send the message again, so the receiver has to be idempotent.
- If the other service can refuse, you need a saga, in which every step has a compensating action that undoes it.

</details>
