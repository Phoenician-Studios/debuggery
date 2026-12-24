> The **time complexity** of a piece of code is how the number of times its most repeated line runs grows with the size of the input.

You don't need math to work out most of them. Find the line that runs most often and ask how many times it runs. A handful of rules gets you there.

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
