This version doesn't change anything, so it has nothing to undo. Each call looks at the first item and asks for two lists of answers: the ones that include the item, and the ones that leave it out.

Look closely at the two ways to stop. If there's nothing left to spend, there is one answer, and it's empty. If there are no items left, or the last price was too high, there's no answer at all. If you confuse the two, you get either no results or wrong ones.

This version copies more than the first one. In exchange, the result of a call depends only on which items are left and how much there is to spend. That means you could store it for the next time, and that's the step from backtracking to [dynamic programming](/#/dsa/dynamic-programming).
