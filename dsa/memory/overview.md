> **Space complexity** is how the memory an algorithm needs grows with the size of its input.

It's written in Big O, like time. A few counters are O(1). A copy of the input, or a set of everything you've seen, is O(n).

People usually mean the extra memory, on top of the input. Whether the answer itself counts differs, so say which you mean: "O(n) for the result, and O(1) besides that."

## What matters most

- **You can often buy time with memory.** Finding a duplicate takes O(n²) steps with no extra memory, or O(n) steps with a set. The set is nearly always worth it.
- **What counts is the most you hold at once.** Making a small list in every round of a loop is fine if each one is thrown away before the next.
- **Recursion isn't free.** Every call that's waiting takes room, and there's a limit to how deep they can go.
- **Don't load what you can stream.** Reading a file line by line takes O(1) memory. Reading it whole takes as much as the file, and a server does that once for every request.
- **Running out of memory is worse than being slow.** A slow program finishes. One with no memory left crashes, and takes everything else on that machine with it.
