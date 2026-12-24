> A **stack** is a collection where the last item added is the first one removed, known as LIFO. You push items onto the top and pop them off the top.

Items come back in the opposite order from how they went in. That suits anything that nests: undo history, brackets, folders in folders, functions calling functions.

Your program runs on one. Every call pushes a frame with its local variables, and returning pops it.

## What matters most

- **It's the tool for "the most recent one that's still open".** When you read a closing bracket, the match is the last opening bracket that hasn't been closed yet, and that's the top.
- **Decide what an empty pop does.** Some languages throw and some hand you an empty value. Check before you pop, or handle both.
- **Any recursion can become a loop with a stack.** That's the fix when the input is so deep that the calls run out of room.
- **Popping should let go of the item.** If your array still points at it, the item stays in memory.
- **A stack that stays sorted answers "what's the next bigger one?"** Before you push, pop everything smaller. Each item goes in and out once, so the whole pass is O(n).
