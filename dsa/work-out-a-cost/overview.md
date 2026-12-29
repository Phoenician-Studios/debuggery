> The **time complexity** of a piece of code is how the total number of steps it takes grows with the size of its input. Calls to other code count with all the steps inside them.

Interviewers usually ask for it as soon as your code works, and at work it's what tells you whether a function will still be fast next year. You can find it without much math. Look for the line that runs most often, and multiply how many times it runs by what it costs each time.

## In order

1. Say what n is, and give a second input its own letter.
2. Find the loops, the recursion, and the calls that contain a loop.
3. Multiply what's nested, and add what comes one after the other.
4. Keep the part that grows fastest, and drop the constants.
5. Do the same for the memory that you use.

## What matters most

- **Look inside the calls.** Searching a list is a loop, whether the language calls it `includes`, `contains` or `in`. If you call it in a loop of your own, you have O(n²), although there's only one `for` in your code.
- **A loop that halves its range is O(log n).** So is one that doubles a counter until it reaches n.
- **Two pointers aren't two loops.** If both only move forward, they take at most 2n steps together, even when one `while` is inside another.
- **Explain it while you go.** "I go through the orders once, and each lookup is constant, so it's linear in the number of orders" is a complete answer in an interview.
