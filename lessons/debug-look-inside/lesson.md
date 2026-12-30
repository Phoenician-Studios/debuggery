> **Logging** is the practice of recording what a program does while it runs, such as its events and the values of its variables. A **breakpoint** is a marker on a line of code where a debugger pauses the program, just before that line runs, so that you can inspect its state.

Reading code tells you what a program is supposed to do. When it does something else, you need to see which values its variables really hold at the moment it goes wrong, and these are the two standard ways to find out.

They complement each other. A debugger shows you everything about a single moment, while a log shows you a few values over a long period, even on a system that you can't pause.

## Log the value and its type

The payment page of a restaurant adds the tip to the bill. A guest with a bill of $40 enters a tip of $6 and is charged $406 instead of $46. Logging what the function receives shows why:

```ts
function addTip(bill: number, tip: number): number {
  return bill + tip;
}

// Text typed into a form arrives as a string, whatever it looks like.
const form = JSON.parse('{ "bill": 40, "tip": "6" }') as { bill: number; tip: number };

console.log(addTip(form.bill, form.tip));
console.log('what addTip was given:', form);
console.log('type of tip:', typeof form.tip);
```

```output
406
what addTip was given: { bill: 40, tip: '6' }
type of tip: string
```

The tip is a string, and when either side of `+` is a string, JavaScript concatenates the two instead of adding them: it converts the number to a string and joins them end to end. If you had logged only `form.tip`, the console would have shown `6`, which looks correct. That's why it's worth logging the whole object and the type as well.

These habits make logs more useful:

- **Label every value,** because a column of ten numbers is hard to interpret once you've forgotten the order.
- **Log what goes into a function and what comes out.** If the input is right and the output is wrong, the problem is inside that function.
- **Never log passwords, tokens or personal data.** Logs are stored, and many people and tools can read them.
- **Remove temporary logging** when you've found the bug, so that it doesn't bury the messages that matter.

Browser consoles can also mislead you. When you expand an object that you logged, the console shows what it contains at that moment, and the object may have changed since it was logged. To record it as it was, log a copy, such as `structuredClone(form)`.

## Pause at a breakpoint

With logging, you have to decide in advance which values might matter. With a breakpoint, you can look at every variable in scope once the program has paused. To set one, click in the margin beside a line number in your editor, or on the line number itself in the Sources panel of Chrome's developer tools, and then follow the steps that reproduce the bug.

The **debugger** is the tool that pauses the program, and it gives you these controls:

| Control    | What it does                                                           |
| ---------- | ---------------------------------------------------------------------- |
| Step over  | Runs the current line and pauses at the next one                       |
| Step into  | Enters the function that the line calls                                |
| Step out   | Finishes the current function and pauses where it was called           |
| Resume     | Continues until the next breakpoint                                    |
| Call stack | Lists the functions that led here, each with its variables             |
| Watch      | Shows the value of an expression that you choose, such as `typeof tip` |

Two variations save time. A **conditional breakpoint** pauses only when a condition is true, such as `typeof tip === 'string'`, which helps when a line runs thousands of times and fails once. A **logpoint** prints a message instead of pausing, so you get logging without changing the code, and there's nothing to remove afterward.

## Choose the right one

| Situation                             | Better choice | Reason                          |
| ------------------------------------- | ------------- | ------------------------------- |
| You don't know which variable matters | Breakpoint    | You can inspect all of them     |
| A value changes over many calls       | Logging       | You can compare the calls       |
| The bug depends on timing             | Logging       | Pausing changes the timing      |
| It only happens in production         | Logging       | You can't pause a system in use |

Timing deserves particular care. In a **race condition**, the result depends on the timing or order of operations that overlap, which the code doesn't control. If two requests race each other, pausing one of them gives the other time to finish, so the bug disappears whenever you use the debugger. Logging also takes time, but far less, so the bug is more likely to stay visible.

## Explain it

Answer out loud before you open the points: **when do you use a debugger, and when do you add logging?**

<details>
<summary>What a good answer covers</summary>

- A debugger pauses the program at a breakpoint, so you can inspect every variable and continue one line at a time. It suits a bug that you can reproduce and don't understand yet.
- Logging leaves a record while the program runs, so you can compare many calls.
- Pausing changes the timing, which can hide a race condition. Logging changes it much less.
- In production, logging is usually the only choice.
- Log a label, the value and its type, and never secrets or personal data.

</details>
