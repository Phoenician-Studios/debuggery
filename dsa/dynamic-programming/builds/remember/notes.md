Write the recursion in the way you'd explain it, and then store each answer in a map. This is called memoization, or working from the top down.

An amount of 0 needs no stamps. For any other amount, the function tries each stamp as the last one and takes the best result. The two lines that use the map make all the difference. With them, an amount of 100 needs about a hundred answers. Without them, the same amounts are calculated again and again, and at a hundred million calls a second, it would take more than a century.

If an amount can't be made, its answer is infinity. Infinity plus one is still infinity, so it never wins against a real answer.
