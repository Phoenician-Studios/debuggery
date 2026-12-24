> **Big O notation** gives an upper limit on how fast the time or memory an algorithm needs grows as its input grows. Constant factors are left out.

O(n), said "order n", means that twice the input is about twice the work. O(n²) means that twice the input is about four times the work.

It doesn't tell you how many seconds something takes. That depends on the machine, the language and the data. Growth doesn't, and that's what makes it useful for comparing two ideas before you've written either.

## What matters most

- **Say what n is.** The number of users? The length of a word? "It's O(n)" means nothing until you do. If there are two sizes, use two letters.
- **Keep the part that grows fastest.** n² + 10n is O(n²). With a million items, the 10n is a rounding error.
- **Drop the constants.** 3n is O(n). A computer that's three times faster would cancel out the 3.
- **O(1) means it doesn't grow.** It can still be slow. A network call takes the same time however long your list is.
- **It's a limit from above.** Strictly, something that takes n steps is also O(n²). In conversation and in interviews people mean the closest one, so give that.
- **Memory is counted the same way.** O(n) space means the extra memory grows with the input.
