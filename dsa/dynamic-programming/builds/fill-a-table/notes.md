Start from zero and work up. By the time you get to 8, the answers for 7, 4 and 3 are already in the table. This is called tabulation, or working from the bottom up. There's no recursion, so nothing can run out of stack.

The order is what you have to get right. Every answer must be filled in before anything needs it. Here, smaller amounts first is enough.

The table gives you the number of stamps. To know which ones, keep a second table with the last stamp used for each amount. Then walk back: at 8 the last stamp was a 4, that leaves 4, and there the last stamp was a 4 too.
