Count the calls, then multiply by the work in one call.

**One call on half:** 16, 8, 4, 2, 1. That's O(log n) calls.

**Two calls, each on half:** the number of calls doubles at every level, but the pieces run out after log n levels. It comes to about 2n calls, so O(n). If every call also goes through its piece, as a merge sort does, that's O(n log n).

**Two calls, each on one less:** the number of calls doubles at every level, and there are n levels. O(2ⁿ).

The last one looks harmless in code, because it's only a line with two calls in it. If the same questions keep coming back, remembering the answers brings it down to O(n).
