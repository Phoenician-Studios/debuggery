> A **unit test** is code that runs a small part of your program with an input you chose, and fails if the result isn't the one you expected.

A test is worth having if it would catch a mistake that somebody could really make. A hundred tests that would never fail are worth nothing.

Projects use a test runner, such as Vitest or Jest for TypeScript, pytest for Python and JUnit for Java. It finds your tests, runs them and shows which ones failed. To keep the examples here complete, they bring a tiny one of their own.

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

The first three try the middle of each group, where nobody makes mistakes. The bug was on the edge: `>` where it should say `>=`.

## Which cases?

1. **An ordinary one**, so you know that it works at all.
2. **Both sides of every edge.** Here that's 3 and 4, 12 and 13, 64 and 65. Testers call this boundary value analysis.
3. **Nothing**: an empty list, an empty text, zero.
4. **What people really send**: the same thing twice, spaces around a name, a list in the wrong order.
5. **Every bug you fix.** Write the test first, watch it fail, and then fix the bug. Now it can't come back without anybody noticing. That's called a **regression test**.

Give each test a name that says what should happen. When it fails in half a year, the name is the first thing somebody reads.

## Test what it does, not how

A good test keeps passing when you rewrite the inside of something and it still works. So use it the way other code does, and don't look at its private parts.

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

A test that says "the array has two items" would have to be rewritten along with the code. Then it can't tell you whether you broke something, and that's what it was for.

## A test that can't fail

This one looks careful. The function under test does nothing about a negative age, and the test is green.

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

When nothing is thrown, the `catch` never runs, so the careless test checks nothing. In Vitest you'd write `expect(() => ticketPrice(-1)).toThrow(RangeError)`, which does it right. Another common way to get here is to forget `await` in front of something that's checked later: the test is over before the check runs.

So see every new test fail once. Break the code on purpose, watch the test go red, and put it back. It takes ten seconds.

## How much is enough?

Coverage tells you which lines ran during the tests. A line that never ran is certainly not tested. A line that did run may still not be checked by anything, so use the number to find gaps and not as a grade.

Put the most tests where the rules are: prices, dates, permissions. Code that only passes a value along needs few or none.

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
