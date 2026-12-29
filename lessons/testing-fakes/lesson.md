> A **test double** is an object or function that takes the place of something real in a test, such as the clock, a server or a random number. Stubs, fakes and mocks are kinds of test double.

Some code is difficult to test because of what it depends on. It asks for the time, picks something at random, or sends a request. A test of such code can pass in the morning and fail in the evening, or fail because a server on another continent is down. People soon stop trusting a test like that, and then it's useless.

The solution is to let the caller pass those things in, which is called **dependency injection**. This shop is open from 8 a.m. to 6 p.m. The first function looks at the clock itself, and the second one is given a time:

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

The rule is the same in both. Only the second function can be asked about one minute to eight, whatever the time is now. The code that uses it in production passes `new Date()`.

## Replace what leaves your program

Do the same with anything that sends something out or gets something from outside. Describe the little that you need from it as an interface. In production, a class behind that interface sends real email. In the test, another one only writes down what it was asked to send.

A library reminds its readers when a book is due within two days. One reader has a full mailbox, and that must not stop the others from getting their reminder:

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

class MockMailer implements Mailer {
  readonly sent: string[] = [];
  async send(to: string, text: string): Promise<void> {
    if (to === 'full@example.com') throw new Error('mailbox full');
    this.sent.push(`${to}: ${text}`);
  }
}

const mailer = new MockMailer();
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

You could hardly test that with a real mail server, because you can't make it fail for one reader whenever you like. With a double, you decide what fails and when. This kind is called a mock, because it remembers what it was asked to send and the test checks that.

## The words people use

- A **stub** gives fixed answers.
- A **fake** is a small version that really works, such as a store that keeps its data in a `Map`.
- A **mock** remembers how it was called, so that the test can check it. `vi.fn()` in Vitest creates one.
- A **spy** also records the calls, and the real function still runs. `vi.spyOn(...)` creates one.

A fake for the library's loans needs only a few lines. It has no fixed answers, because what it returns depends on what was saved before:

```ts
interface LoanStore {
  save(title: string, dueOn: string): Promise<void>;
  dueBefore(day: string): Promise<string[]>;
}

class FakeLoanStore implements LoanStore {
  private readonly loans = new Map<string, string>();

  async save(title: string, dueOn: string): Promise<void> {
    this.loans.set(title, dueOn);
  }

  async dueBefore(day: string): Promise<string[]> {
    return [...this.loans].filter(([, dueOn]) => dueOn < day).map(([title]) => title);
  }
}

const loans = new FakeLoanStore();
await loans.save('Dune', '2027-03-01');
await loans.save('Emma', '2027-03-20');
console.log(await loans.dueBefore('2027-03-10'));

await loans.save('Dune', '2027-03-15');
console.log(await loans.dueBefore('2027-03-10'));
```

```output
[ 'Dune' ]
[]
```

Many people call every test double a mock. In the strict sense, a mock even knows beforehand which calls to expect, and fails the test when they don't come. Vitest leaves that check to your test. More important than the name is what the test checks. "One email went to Kai" is about the result. "`send` was called before `save`, with these four arguments" is about how the code is written, and that test breaks as soon as you reorganize the code, even if it still works.

## When you can't change the code

Sometimes the code looks at the clock itself, and you can't change it. Test runners can replace things from outside:

- `vi.useFakeTimers()` gives you a clock that stands still. `vi.setSystemTime(...)` sets it, and `vi.advanceTimersByTime(5000)` moves it forward by five seconds without waiting. Use it for anything with `setTimeout`.
- **Mock Service Worker** intercepts requests on their way out and responds to them, so your code calls `fetch` as it always does.
- `vi.mock('./mailer')` replaces a whole module. Use it last, because the test then depends on where the code is stored.

Put everything back after each test, or the next one runs with your clock.

## A double can be wrong

A double does what you believe the real thing does. If the real service sends `null` for an empty list and your double sends `[]`, every test passes and the page is broken.

So use a double for what's slow, random or not yours, and the real thing for everything else. Then add a few tests that run against the real service or database. They're the ones that tell you when it no longer behaves as your double does.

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
