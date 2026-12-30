> A **unit test** is code that runs a small part of your program with an input that you chose, and fails if the result isn't the one you expected.

Tests let you change code that somebody else wrote two years ago, and know within seconds whether it still does its job. That only works if they'd notice a mistake. It's easy to write a hundred tests that never fail, whatever you break, so the question behind every test is which mistake it would catch.

Projects use a test runner, such as Vitest or Jest for TypeScript, pytest for Python and JUnit for Java. It finds your tests, runs them and shows which ones failed. The examples here bring a tiny runner of their own, so that they're complete.

A zoo sells tickets, and the comment above the function has its price list. Four tests check the function:

```ts
function test(name: string, run: () => void): void {
  try {
    run();
    console.log(`✓ ${name}`);
  } catch (error) {
    console.log(`✗ ${name}: ${error instanceof Error ? error.message : error}`);
  }
}
function expectEqual(actual: unknown, expected: unknown): void {
  if (actual !== expected) throw new Error(`expected ${expected} but got ${actual}`);
}

/** Free under 4, 6 euros up to and including 12, then 11. People of 65 and over pay 8. */
function ticketPrice(age: number): number {
  if (age < 4) return 0;
  if (age <= 12) return 6;
  if (age > 65) return 8;
  return 11;
}

test('a child pays 6', () => expectEqual(ticketPrice(8), 6));
test('an adult pays 11', () => expectEqual(ticketPrice(30), 11));
test('a senior pays 8', () => expectEqual(ticketPrice(80), 8));
test('someone of exactly 65 pays 8', () => expectEqual(ticketPrice(65), 8));
```

```output
✓ a child pays 6
✓ an adult pays 11
✓ a senior pays 8
✗ someone of exactly 65 pays 8: expected 8 but got 11
```

The first three tests picked an age from the middle of each group, where mistakes are rare. The bug was at the edge, where the function says `>` and the price list calls for `>=`. A case like that, at the limit of what the code handles, is called an **edge case**.

## Which cases?

You can't test every age, so choose the ones that are most likely to go wrong:

1. **An ordinary one**, so you know that it works at all.
2. **Both sides of every edge.** Here that's 3 and 4, 12 and 13, 64 and 65. Testers call this **boundary value analysis**.
3. **Nothing**, such as an empty list, an empty string or zero.
4. **What people really send**: the same thing twice, spaces around a name, a list in the wrong order.
5. **Every bug you fix.** Write the test first, watch it fail, and then fix the bug. From then on, the test fails if the bug ever comes back, which is why it's called a [regression test](/lessons/debug-regression-test).

Give each test a name that says what should happen. When it fails in half a year, the name is the first thing that somebody reads.

## Test the behavior

A good test keeps passing when you rewrite the inside of something and it still works. So use the code the way other code does, and leave its private parts alone. Here are two versions of a playlist that keeps each song once. One uses an array and the other a Set, and the same test fits both:

```ts
interface Playlist {
  add(song: string): void;
  songs(): string[];
}

function listPlaylist(): Playlist {
  const songs: string[] = [];
  return {
    add: (song) => void (songs.includes(song) || songs.push(song)),
    songs: () => [...songs],
  };
}

function setPlaylist(): Playlist {
  const songs = new Set<string>();
  return { add: (song) => void songs.add(song), songs: () => [...songs] };
}

for (const make of [listPlaylist, setPlaylist]) {
  const playlist = make();
  playlist.add('Clocks');
  playlist.add('Yellow');
  playlist.add('Clocks');
  const isRight = playlist.songs().join() === 'Clocks,Yellow';
  console.log(`${isRight ? '✓' : '✗'} ${make.name} keeps each song once, in order`);
}
```

```output
✓ listPlaylist keeps each song once, in order
✓ setPlaylist keeps each song once, in order
```

A test that said "the array has two items" would have to be rewritten together with the code. Then it couldn't tell you whether the rewrite broke anything, and that was its purpose.

## A test that can't fail

Suppose the zoo decides that a negative age is an error, and nobody has changed the function yet. Two tests check for the error, and only one of them notices that it's missing:

```ts
const ticketPrice = (age: number) => (age < 4 ? 0 : 11);

function careless(): void {
  try {
    ticketPrice(-1);
  } catch (error) {
    if (!(error instanceof RangeError)) throw new Error('the wrong kind of error');
  }
}

function careful(): void {
  let thrown: unknown;
  try {
    ticketPrice(-1);
  } catch (error) {
    thrown = error;
  }
  if (!(thrown instanceof RangeError)) throw new Error('a negative age was accepted');
}

for (const run of [careless, careful]) {
  try {
    run();
    console.log(`✓ ${run.name}`);
  } catch (error) {
    console.log(`✗ ${run.name}: ${error instanceof Error ? error.message : error}`);
  }
}
```

```output
✓ careless
✗ careful: a negative age was accepted
```

Nothing was thrown, so the `catch` in the careless test never ran, and nothing was checked. In Vitest, you'd write `expect(() => ticketPrice(-1)).toThrow(RangeError)`, which gets this right. A forgotten `await` has the same effect, because the test is over before the check runs.

So watch every new test fail once. Break the code on purpose, see the test turn red, and undo the change. It takes ten seconds, and it's the only proof that the test works.

## How much is enough?

**Coverage** tells you which lines ran during the tests. A line that never ran is certainly untested. A line that did run may still not be checked by anything, as the careless test shows. Use the number to find gaps, and don't treat it as a grade.

Put most of your tests where the rules are, such as prices, dates and permissions. Code that only passes a value along needs few or none.

## Explain it

Answer out loud before you open the points: **what makes a good unit test?**

<details>
<summary>What a good answer covers</summary>

- It would catch a mistake that somebody could really make.
- It tests what the code does, not how, so it still passes after you rewrite the inside.
- It covers an ordinary case, both sides of every edge, and empty input.
- Its name says what should happen, because that's what you read when it fails.
- You've seen it fail once. A test that can't fail proves nothing.

</details>
