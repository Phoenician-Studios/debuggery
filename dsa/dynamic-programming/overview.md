> **Dynamic programming** is solving a problem by combining the answers to smaller versions of it, and storing each answer because the same smaller versions come up again and again.

A problem needs two things for this to work. It has **optimal substructure** when the best answer is made of best answers to smaller versions. It has **overlapping subproblems** when the same smaller versions keep coming back. Without the second, there's nothing to gain from storing answers.

Both builds answer this: you have stamps worth 1, 4 and 5, as many as you like. What's the fewest that make exactly 8? Taking the largest first gives 5, 1, 1, 1. The best answer is 4 and 4.

## When to reach for it

- The question asks for the fewest, the most, the longest, or how many ways.
- One choice leaves you with a smaller version of the same question.
- Plain recursion gives the right answer and is far too slow.
- Always taking what looks best right now gives a wrong answer on some small example.

## What matters most

- **Say what one answer means, in a sentence.** "`fewest(n)` is the fewest stamps that make exactly n." If you can't write that sentence, the code won't work either. This is most of the job.
- **Then ask about the last choice.** The last stamp was a 1, a 4 or a 5. Whichever it was, the rest was made in the best way too. If the rest could be made with fewer stamps, so could the whole. That's the optimal substructure. So the answer is one more than the best of `fewest(n - 1)`, `fewest(n - 4)` and `fewest(n - 5)`.
- **Only remember by what the answer depends on.** If it depends on two things, like a position and the money left, both belong in the key. Leave one out and you'll get answers to other questions.
- **Give "impossible" its own value.** Infinity works well for a minimum. Zero looks like a real answer.
- **Write the recursion first.** Get it right on small inputs, then add the remembering, and turn it into a table only if you need to.
