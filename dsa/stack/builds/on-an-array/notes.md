The end of a dynamic array is already a fast place to add and remove, so let the top be the end. Going the other way round, with the top at position 0, would move every item on each push.

The class adds very little code. What it adds is a limit: whoever uses it can't reach into the middle.

`isBalanced` is the usual first use. Push each opening bracket. When a closing one arrives, it has to match the top. At the end nothing may be left over, and that last check is the one people forget.
