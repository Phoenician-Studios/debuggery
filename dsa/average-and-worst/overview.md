> The **worst case** is the most work that an operation can take on an input of a given size.
>
> The **average case** is the work that it takes on average, over all the inputs of that size that it could get.
>
> The **amortized cost** is the total cost of a series of operations divided by their number, for the worst series there is.

"How slow is it?" can mean any of the three, and the answers can be far apart. A lookup in a hash map is O(1) on average and O(n) in the worst case, and both are correct. Big O can describe each of them, so say which one you mean.

## What matters most

- **The worst case is the default.** If somebody says O(n) and nothing else, that's usually what they mean.
- **The average case is about the inputs.** A hash map is fast for nearly all keys. If all of them land in the same slot, it's as slow as a list.
- **The amortized cost is about many operations in a row.** Adding to a dynamic array is O(1) amortized. A single add can be slow, but the total for a thousand of them is always small.
- **An average can let you down, and an amortized cost can't.** Unlucky data breaks an average. The total behind an amortized cost holds for any data.
- **Somebody may cause the worst case on purpose.** If strangers choose the input, they can send exactly what makes your code slow. Against a hash map, that attack is called hash flooding, and it's why some languages mix a secret random number into the hashes of their strings.
- **Look at the slowest requests, too.** If 99 requests take 40 ms and one takes ten seconds, the average is 140 ms. That looks fine, and it hides the person who waited, which is why teams also watch a high percentile such as the 99th.
