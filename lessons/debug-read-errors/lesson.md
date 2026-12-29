> A **stack trace** is a record of the function calls that were in progress when an error occurred, with the file and line number of each one.

A stack trace is often the most precise evidence you have about a failure. It names the line that failed and the calls that led there, so you can open the right file immediately instead of searching the codebase for it. In a real application, however, it's often dozens of lines long, and most of them belong to frameworks and libraries that you didn't write. You need to know which parts to look at first.

## The three parts of an error

An error gives you three pieces of information, and each answers a different question:

- **The type**, such as `TypeError`, tells you what kind of problem occurred.
- **The message** describes the problem, often with the name or the value involved.
- **The stack trace** shows where it occurred, and how the program got there.

A museum prints an address label for each of its members. The program below prints two labels, and the second member, Sam, never entered an address. The last few lines print the function names from the trace, and leave out the rest.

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

The type and the message tell you that the program tried to read `city` from a value that was `undefined`. The trace adds that this happened in `cityOf`, which was called by `labelFor`, which was called by `printLabels`.

Those three calls were on the **call stack**, which is where a program keeps track of the calls that haven't returned yet. Each call has a **stack frame** there, and each entry in a trace describes one frame. A complete entry includes the location: in Chrome and Node.js, it looks like `at cityOf (labels.ts:7:26)`, which gives the file, the line and the column. Firefox and Safari use a different format for the trace, and other words for the message.

## Find the line to open

1. **Read the type and the message.** They're easy to skip when a wall of text appears, and sometimes they contain the whole answer.
2. **Find the most recent call in your own code.** Any library frames that are more recent usually belong to a function that received a value it couldn't handle, so the mistake is more likely to be in your call than in the library.
3. **Open that line,** and work out which value on it matches the message.
4. **If the line looks correct, move on to its caller,** and check what it passed in.

Where the most recent call appears depends on the language. JavaScript and Java list it first. Python lists it last, under the heading "Traceback (most recent call last)", so there you start at the bottom.

In Java, one exception can also wrap another. The trace then has a section for each wrapped exception, starting with "Caused by", and the last of them is usually the original problem.

## The line that fails may not be the line to fix

A stack trace shows where the program noticed the problem, but the mistake itself may have happened much earlier. The label program stopped in `cityOf`, and yet there are three places where you could reasonably correct it:

- `cityOf` could handle a member without an address.
- `printLabels` could receive only the members who have one.
- The sign-up form could require an address, so that a member without one is never saved.

The trace can't tell you which of them is right, because that depends on the requirements: is a member allowed to have no address? The code does contain a clue, though. The `!` after `address` is a non-null assertion. It tells TypeScript that the value is never `null` or `undefined`, and that turned off the check that would have caught this mistake before the program ran.

So start at the line in the trace, and follow the incorrect value back through the calls until you find where it first went wrong.

## Explain it

Answer out loud before you open the points: **you get a stack trace of 40 lines. How do you read it?**

<details>
<summary>What a good answer covers</summary>

- Start with the type and the message, which say what went wrong.
- Find the most recent call in your own code. The library frames around it usually only show where a bad value ended up.
- Follow the callers from there to see how the program reached that line. JavaScript and Java list the most recent call first, and Python lists it last.
- In Java, look for the last "Caused by", which is usually the original exception.
- The line that failed is where the problem was noticed. The incorrect value may come from an earlier call.

</details>
