## Explain it

Answer out loud before you open the points: **how do you recognize a dynamic programming problem, and how do you start?**

<details>
<summary>What a good answer covers</summary>

- It asks for the fewest, the most or how many ways, and one choice leaves a smaller version of the same question.
- It needs optimal substructure, so the best answer is made of best answers, and overlapping subproblems, so storing them pays off.
- Say in a sentence what one stored answer means. Then ask what the last choice could have been.
- Write the recursion and keep its answers, which is memoization. Or fill a table from small to large, which is tabulation.
- The cost is the number of different subproblems times the work for each. Without storing them, it can be exponential.
- If the same subproblems never come back, storing answers gains nothing.

</details>
