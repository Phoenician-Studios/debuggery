> **Dynamic programming** is a method for solving a problem by combining the answers to smaller versions of it, and storing each answer because the same smaller versions come up again and again.

It works for problems with two properties. A problem has **optimal substructure** if its best answer consists of the best answers to smaller versions. It has **overlapping subproblems** if the same smaller versions keep coming back. Without the second, there would be no point in storing the answers.

Both builds answer this question: you have stamps worth 1, 4 and 5, as many as you like, and need exactly 8. What's the smallest number of stamps? If you always take the largest stamp that fits, you get 5, 1, 1, 1. The best answer is 4 and 4.

## When to use it

- The question asks for the fewest, the most, the longest, or the number of ways.
- After one choice, you have a smaller version of the same question.
- Plain recursion gives the right answer, but it's far too slow.
- If you always take what looks best at the moment, there's a small example where the answer is wrong. The stamps above are one.

## What matters most

- **Say in one sentence what a stored answer means.** Here it's "`fewest(n)` is the smallest number of stamps that make exactly n". Everything else follows from that sentence, so don't start to write code before you have it.
- **Then ask what the last choice could have been.** The last stamp was a 1, a 4 or a 5, and the stamps before it made the rest in the best way. If they didn't, you could replace them with fewer, and the whole answer would get better too. So the answer is one more than the smallest of `fewest(n - 1)`, `fewest(n - 4)` and `fewest(n - 5)`.
- **Store an answer under everything that it depends on.** If it depends on a position and on the money that's left, both belong in the key. If you leave one out, you get the answer to a different question.
- **Give "impossible" a value of its own.** For a minimum, use infinity. A zero would look like a real answer, and the best one possible.
- **Write the recursion first.** Test it with small inputs, then store the answers, and turn it into a table only if you need to.
