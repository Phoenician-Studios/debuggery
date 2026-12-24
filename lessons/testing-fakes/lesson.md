> A **test double** is an object or function that takes the place of something real in a test, such as the clock, a server or a random number. Stubs, fakes and mocks are kinds of test double.

Some code is hard to test because of what it reaches for. It asks what time it is, picks at random, or sends a request. Then the test gives a different answer in the evening, or fails because a server on the other side of the world is down.

The way out is to let the caller hand those things in, which is called dependency injection.

```ts
function isOpenNow(): boolean {
  const hour = new Date().getHours();
  return hour >= 8 && hour < 18;
}

function isOpen(at: Date): boolean {
  const hour = at.getHours();
  return hour >= 8 && hour < 18;
}

console.log(typeof isOpenNow(), 'and that is all we can say');
console.log(isOpen(new Date('2027-03-01T07:59:00')));
console.log(isOpen(new Date('2027-03-01T08:00:00')));
console.log(isOpen(new Date('2027-03-01T18:00:00')));
```

```output
boolean and that is all we can say
false
true
false
```

The rule is the same. The second one can be asked about one minute to eight, whatever the time is now. The code that calls it passes `new Date()`.

## A fake server

Do the same with anything that leaves your program. Describe the little you need from it as an interface. The real one sends an email. The one in the test writes down what it was asked to do.

```ts
interface Mailer {
  send(to: string, text: string): Promise<void>;
}
interface Loan {
  email: string;
  title: string;
  daysLeft: number;
}

async function remindReaders(loans: readonly Loan[], mailer: Mailer): Promise<string[]> {
  const failed: string[] = [];
  for (const { email, title, daysLeft } of loans) {
    if (daysLeft > 2) continue;
    try {
      await mailer.send(email, `Please bring back ${title}`);
    } catch {
      failed.push(email);
    }
  }
  return failed;
}

class FakeMailer implements Mailer {
  readonly sent: string[] = [];
  async send(to: string, text: string): Promise<void> {
    if (to === 'full@example.com') throw new Error('mailbox full');
    this.sent.push(`${to}: ${text}`);
  }
}

const mailer = new FakeMailer();
const failed = await remindReaders(
  [
    { email: 'full@example.com', title: 'Dune', daysLeft: 0 },
    { email: 'kai@example.com', title: 'Emma', daysLeft: 2 },
    { email: 'lou@example.com', title: 'Ulysses', daysLeft: 3 },
  ],
  mailer,
);
console.log(mailer.sent);
console.log(failed);
```

```output
[ 'kai@example.com: Please bring back Emma' ]
[ 'full@example.com' ]
```

Look at what this can test that a real mail server can't: one full mailbox must not stop the others from getting their reminder. With a fake, you decide when it fails.

## The words people use

- A **stub** gives fixed answers.
- A **fake** is a small version that really works, such as a store that keeps its data in a `Map`.
- A **mock** remembers how it was called, so the test can check it. `vi.fn()` in Vitest makes one.
- A **spy** also records the calls, and the real function still runs. `vi.spyOn(...)` makes one.

Many people call all three mocks. The difference that matters is what the test checks. "One email went to Kai" is about the result. "`send` was called before `save`, with these four arguments" is about how the code is written, and breaks when you tidy up.

## When code reaches for it anyway

You can't always change the code. Test runners can swap things from outside:

- `vi.useFakeTimers()` gives you a clock that stands still. `vi.setSystemTime(...)` sets it, and `vi.advanceTimersByTime(5000)` lets five seconds pass in no time. Use it for anything with `setTimeout`.
- Mock Service Worker catches requests on their way out and answers them. Your code still calls `fetch` like it always does.
- `vi.mock('./mailer')` replaces a whole file. Keep it for last, because it ties the test to where things are stored.

Put everything back after each test, or the next one gets your clock.

## A fake can be wrong

A fake does what you think the real thing does. If the real service sends `null` for an empty list and your fake sends `[]`, every test is green and the page is broken.

So don't fake everything. Fake what's slow, random or not yours, and use the real thing for the rest. Then have a few tests that run against the real service or database, to catch the day it stops doing what your fake does.

## Explain it

Answer out loud before you open the points: **what's the difference between a stub, a fake and a mock?**

<details>
<summary>What a good answer covers</summary>

- All three are test doubles: they take the place of something real in a test.
- A stub gives fixed answers.
- A fake really works, in a simple way, such as a store that keeps its data in a `Map`.
- A mock remembers how it was called, and the test checks that.
- Prefer to check the result. A test about calls breaks when you reorganize the code.
- A double can differ from the real thing, so keep a few tests that use the real one.

</details>
