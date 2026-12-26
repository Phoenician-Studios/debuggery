> **Recursion** is a technique in which a function calls itself to solve a smaller part of the same problem. It stops at a **base case**, which is a part simple enough to answer directly.

Some data contains more of itself. Folders hold folders, comments have replies that have replies, and a menu can open another menu. A loop handles one level of that, and you don't know in advance how many there are. With recursion, you write a function that deals with one item, and calls itself for whatever is inside.

This one adds up the size of a folder and of everything in it:

```in-language
folders
```

If you try to follow every call in your head, it gets confusing quickly. Read it one level at a time instead. Assume that the call returns the right number for an inner folder, and check only that this level adds it up correctly. The function doesn't need to know how deep the folders go.

## It has to stop somewhere

Every recursive function needs a case in which it doesn't call itself. For the folders, that's a folder with nothing inside: the loop has nothing to do, and the function returns. When you write such a function, decide on that case first. Then check that each call works on something smaller, so that it always gets closer to that case.

This function has no base case, so it would count down forever:

```in-language
endless
```

A call that hasn't returned yet takes up space on the **call stack**, and that space is limited. Using it up is called a **stack overflow**. It nearly always means that the base case is missing or never reached.

Sometimes the data really is thousands of levels deep. Then use a loop, and keep the items that are still to do on a stack of your own, which has far more room than the call stack.

## Explain it

Answer out loud before you open the points: **what does a recursive function need, and what can go wrong?**

<details>
<summary>What a good answer covers</summary>

- A base case that it answers directly, without calling itself.
- A recursive case that works on something smaller, so it always gets closer to the base case.
- Every call that hasn't returned takes space on the call stack. Too many cause a stack overflow.
- The fix for very deep data is a loop with a stack of your own.
- It suits data that contains more of itself, such as trees.

</details>
