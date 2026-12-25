## Explain it

Answer out loud before you open the points: **how do you recognize a dynamic programming problem, and how do you start?**

<details>
<summary>What a good answer covers</summary>

- It asks for the fewest, the most or the number of ways, and one choice leaves a smaller version of the same question.
- It needs optimal substructure, so that the best answer consists of best answers, and overlapping subproblems, so that storing them saves work.
- Say in one sentence what a stored answer means. Then ask what the last choice could have been.
- Write the recursion and store its answers, which is called memoization. Or fill a table from small to large, which is called tabulation.
- The cost is the number of different subproblems times the work for each. If you don't store the answers, it can be exponential.
- If the same subproblems never come back, storing the answers gains nothing.

</details>
