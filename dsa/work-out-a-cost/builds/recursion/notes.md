For a function that calls itself, count the calls, and multiply them by the work in each one. The three functions in this example do nothing but call themselves, so you can see how the number of calls grows:

- **One call on half of the input:** 16, 8, 4, 2, 1. That's O(log n) calls.
- **Two calls, each on half:** the number of calls doubles at every level, and there are only log n levels. In total, that's about 2n calls, so O(n). If every call also goes through its part of the list, as in a merge sort, it's O(n log n).
- **Two calls, each on one item less:** the number doubles at every level again, but now there are n levels. That's O(2ⁿ).

The last one is easy to miss when you read code, because it's a single line with two calls in it. If the calls keep asking the same questions, store the answers. That's called [memoization](/#/dsa/dynamic-programming), and it often brings the work down to O(n).
