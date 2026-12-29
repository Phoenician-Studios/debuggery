This version starts at 0 and works its way up. When it gets to 8, the answers for 7, 4 and 3 are already in the table. That's called **tabulation**, or the bottom-up approach. There's no recursion, so it can't overflow the call stack.

The order matters here, because every answer has to be in the table before another one needs it. In this problem, it's enough to go from small amounts to large ones.

The table gives you the number of stamps. To find out which ones they are, a second table stores the last stamp for each amount. Then you walk back: the last stamp for 8 is a 4, which leaves 4, and the last stamp for 4 is a 4 as well.
