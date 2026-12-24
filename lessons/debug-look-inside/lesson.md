> A **breakpoint** is a mark on a line of code that makes the program pause just before it runs that line, so you can look at the variables. **Logging** is writing those values out while the program keeps running.

Both answer the same question: what does this variable hold at this moment? Reading code tells you what should happen. These tell you what did.

## Print the value and its type

Printing is the quickest way to look inside, and it works everywhere. This function should add a tip to a bill.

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

The total is 406 because `+` joins text. Printing only `form.tip` would show `6`, which looks right. That's why the last two lines print the whole object and the type.

Three habits make logging more useful:

- **Say what you're printing.** Ten numbers in a row mean nothing without a label.
- **Print before and after.** The value going into a function and the value coming out tell you whether the problem is inside it.
- **Take it out afterwards.** And never log passwords, tokens or personal data, because logs are kept and many people can read them.

One surprise to know about: the browser's console shows an object as it is when you click it open, not as it was when you logged it. To record it at that moment, log a copy, such as `structuredClone(form)`.

## Pause the program

With a breakpoint you don't have to choose in advance what to print. The program stops, and every variable is there to look at. Click next to a line number in your editor, or in the Sources panel of the browser's developer tools. Then run your steps to reproduce the bug.

While it's paused, a **debugger** gives you these controls:

| Control    | What it does                                                           |
| ---------- | ---------------------------------------------------------------------- |
| Step over  | Runs this line and stops at the next one                               |
| Step into  | Goes inside the function that this line calls                          |
| Step out   | Finishes this function and stops where it was called                   |
| Resume     | Runs on until the next breakpoint                                      |
| Call stack | Shows which functions led here. Click one to see its variables         |
| Watch      | Shows an expression that you typed, such as `typeof tip`, at each stop |

In a loop that goes around a thousand times, use a **conditional breakpoint**. It has a condition such as `tip > 100`, and only stops when that's true.

A **logpoint** is a mark that prints a message instead of pausing. You get logging without changing the code, so there's nothing to take out afterwards.

## Which one when

| Situation                                           | Use                                                |
| --------------------------------------------------- | -------------------------------------------------- |
| You don't know yet which variable matters           | A breakpoint, because you can look at all of them  |
| You want to see how a value changes over many calls | Logging, because you can compare the lines         |
| It depends on timing                                | Logging, because pausing changes the timing        |
| It only happens in production                       | Logging, because you can't pause a site people use |

## Explain it

Answer out loud before you open the points: **when do you use a debugger, and when do you add logging?**

<details>
<summary>What a good answer covers</summary>

- A debugger pauses the program at a breakpoint, so you can inspect every variable and go on one line at a time.
- Logging leaves a record while the program runs, so you can compare many calls.
- Pausing changes the timing, which can hide a bug between two tasks. Logging changes it much less.
- In production, logging is usually the only choice.
- Log a label, the value and its type, and never secrets or personal data.

</details>
