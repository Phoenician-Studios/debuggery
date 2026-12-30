> **Big O notation** describes how the time or memory that an algorithm needs grows as its input grows. It gives an upper bound and leaves out constant factors.

A page that lists 50 orders loads instantly, and the same page takes half a minute for a customer with 50,000. Nothing in the code is broken. The work simply grows faster than the list, and Big O is how engineers describe that before a customer finds out.

O(n), read as "O of n" or "order n", means that twice the input needs about twice the work. O(n²) means that twice the input needs about four times the work. Neither of them says how many seconds it takes, because that depends on the machine and the language. The growth doesn't, so you can compare two ideas before you've written either of them.

## What matters most

- **Say what n is.** It could be the number of users or the length of a word, so "it's O(n)" means nothing until you've said it. If there are two sizes, use two letters.
- **Keep the part that grows fastest.** n² + 10n is O(n²), because with a million items, the 10n is a hundred-thousandth of the total.
- **Drop the constants.** 3n is O(n). A computer that's three times as fast would cancel out the 3.
- **O(1) means that it doesn't grow.** It can still be slow. A network call takes the same time however long your list is.
- **It's an upper bound.** Strictly speaking, something that takes n steps is also O(n²). At work and in interviews, people mean the tightest bound, so give that one.
- **Memory is counted in the same way.** O(n) space means that the extra memory grows in proportion to the input.
