> A **stack** is a collection where the last item added is the first one removed, known as LIFO (last in, first out). You push items onto the top and pop them off the top.

Items come back in the opposite order from how they were added. That fits an undo history, which takes back the newest edit first, and anything that nests, such as brackets or folders inside folders.

Your program runs on a stack too. Every call pushes a frame with its local variables onto the call stack, and returning pops it.

## What matters most

- **A stack finds the newest thing that's still open.** A closing bracket belongs to the last opening bracket that hasn't been closed yet, and that's the one on top.
- **Decide what a pop on an empty stack does.** Some languages throw an error, and others return an empty value. Check before you pop, or handle both.
- **Any recursion can become a loop with a stack.** That's the fix when the input is nested so deeply that the call stack overflows.
- **Popping has to let go of the item.** If your array still refers to it, its memory can't be freed.
- **A monotonic stack answers "what's the next larger one?"** It's a stack that you keep in sorted order. Before you push an item, pop every smaller one: the new item is the next larger one for each of them. Every item is pushed once and popped at most once, so the whole pass is O(n).
