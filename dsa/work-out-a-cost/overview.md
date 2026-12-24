> The **time complexity** of a piece of code is how the total number of steps it takes grows with the size of its input. Calls to other code count with all the steps inside them.

You don't need math to work out most of them. Find the line that does the most work: how many times it runs, times what it costs each time. A handful of rules gets you there.

## In order

1. Say what n is, and give a second input its own letter.
2. Find the loops, the recursion, and the calls that are loops in disguise.
3. Multiply what's nested. Add what comes one after the other.
4. Keep the largest part and drop the constants.
5. Do the same for the memory you create.

## What matters most

- **Look inside the calls.** `contains` on a list is a loop. Call it in a loop and you have O(n²), with only one `for` on the screen. This is the one people miss.
- **A loop that halves is O(log n).** So is one that doubles its counter until it reaches n.
- **Two pointers aren't two loops.** If both only move forward, they take at most 2n steps together, even when one `while` sits inside another.
- **Say it out loud as you go.** "I go through the orders once, and each lookup is constant, so it's linear in the orders." That's all an interviewer wants to hear.
