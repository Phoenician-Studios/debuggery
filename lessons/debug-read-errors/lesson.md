> A **stack trace** is the list of function calls that were in progress when an error was thrown, each with its file and line number.

An error has three parts, and each answers a different question.

- **The type**, such as `TypeError`: what kind of thing went wrong.
- **The message**: what exactly went wrong, often with the name or the value involved.
- **The stack trace**: where it happened, and how the program got there.

```ts
interface Member {
  name: string;
  address?: { city: string };
}

function cityOf(member: Member): string {
  return member.address!.city;
}

function labelFor(member: Member): string {
  return `${member.name}, ${cityOf(member)}`;
}

function printLabels(members: Member[]): void {
  for (const member of members) console.log(labelFor(member));
}

try {
  printLabels([{ name: 'Ada', address: { city: 'Lyon' } }, { name: 'Sam' }]);
} catch (error) {
  if (!(error instanceof Error)) throw error;
  console.log(error.name);
  console.log(error.message);
  // Keep only our own three functions, in the order the trace lists them.
  const calls = (error.stack ?? '').match(/cityOf|labelFor|printLabels/g) ?? [];
  console.log(calls.join('\n'));
}
```

```output
Ada, Lyon
TypeError
Cannot read properties of undefined (reading 'city')
cityOf
labelFor
printLabels
```

Read it aloud as a sentence. Something tried to read `city` from a value that was `undefined`. It happened in `cityOf`, which was called by `labelFor`, which was called by `printLabels`.

The message above comes from Chrome and Node. Firefox and Safari word it differently, and write the trace in a format of their own. The example prints only the names. A real trace also has the place. In Chrome that looks like `at cityOf (labels.ts:7:26)`: the file, the line, and the position in that line. Each of these lines is called a **stack frame**.

## Which line to open

1. Read the type and the message first. People often skip them, and they may already be the answer.
2. Find the first frame that is a file of yours. The frames above it are usually from a library that was handed something it couldn't use.
3. Open that line and ask which value on it could be the one in the message.
4. If the line looks right, go one frame down, to the function that called it.

The order depends on the language. JavaScript and Java put the most recent call first. Python puts it last, under the heading "Traceback (most recent call last)", so there you start reading at the bottom.

In Java, an error can also be wrapped in another one. The trace then has a part that starts with "Caused by". The last of those is usually the original problem.

## Where it fails isn't always where it's wrong

In the example, `cityOf` is where the program stopped. But the mistake could be in any of three places:

- `cityOf` should have expected that some members have no address.
- `printLabels` should have been given only members with an address.
- The sign-up form should never have saved a member without one.

A stack trace tells you where the program noticed the problem. It's the place to start, and from there you follow the bad value back to where it came from. The `!` after `address` is a clue here. It tells TypeScript "trust me, this is always there", and that wasn't true.

## Explain it

Answer out loud before you open the points: **you get a stack trace of 40 lines. How do you read it?**

<details>
<summary>What a good answer covers</summary>

- The type and the message first.
- Then the frame closest to the error that is your own code, not the library's.
- The frames show how the program got there, from the most recent call to the oldest. Python prints them the other way around.
- In Java, look for the last "Caused by".
- The line where it was thrown is where the problem was noticed. The wrong value may come from an earlier call.

</details>
