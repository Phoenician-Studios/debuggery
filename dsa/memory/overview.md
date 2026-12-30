> The **space complexity** of an algorithm is how the memory it needs grows with the size of its input.

It's written in Big O, like time. A few counters are O(1), and a copy of the input is O(n). Memory gets less attention than time, until a server handles a hundred large files at once. A program that's too slow still finishes. One that runs out of memory crashes, and everything else that it was doing is lost.

When people talk about space, they usually mean the extra memory in addition to the input, which is called auxiliary space. Whether the result counts isn't settled, so say which you mean: "O(n) for the result, and O(1) besides that."

## What matters most

- **You can often trade memory for time.** If you compare every pair to find a duplicate, that takes O(n²) steps and no extra memory. With a set, it takes O(n) steps and O(n) memory. This is a space-time trade-off, and here it's nearly always worth making.
- **What counts is the most that you hold at once.** If a loop creates a small list in every round and doesn't keep it, the memory doesn't add up.
- **Recursion needs memory.** Every call that's waiting for another one keeps a frame on the call stack, and there's a limit to how many can wait.
- **Don't load what you can stream.** Reading a file line by line needs only as much memory as the longest line. Reading all of it needs as much as the file, and on a server, that's once for every request.
