> The **worst case** is the most work an operation can take, and the **average case** is what it takes on average over all the inputs it could get. The **amortized cost** is the cost per operation when you spread the total of many operations over them, even in the worst case.

"How slow is it?" can mean any of the three. Big O can describe each of them, so say which one you mean.

## What matters most

- **Worst case is the default.** If someone says O(n) and nothing else, that's what they mean.
- **Average means "over all the inputs it could get".** A hash map lookup is O(1) on average. If every key lands in the same place, it's as slow as a list.
- **Amortized means "over many operations".** Adding to a dynamic array is amortized O(1). One add can be slow, but a thousand adds can't all be.
- **Average and amortized aren't the same.** An average can let you down when the data is unlucky. An amortized cost always holds for the total.
- **Someone may pick the worst case on purpose.** If strangers choose the input, they can send exactly what makes your code slow. Languages mix a secret into their text hashes for this reason.
- **For users, look at the slow requests.** If one request in a hundred takes ten seconds, the average looks fine and a hundredth of your visitors leave.
