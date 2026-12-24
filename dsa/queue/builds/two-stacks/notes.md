A stack gives items back in reverse. Pour one stack into another and you reverse them again, so they come out in the order they went in.

New items go on the `arriving` stack. To take one, pop from `leaving`. Only when `leaving` is empty do you pour everything from `arriving` into it. If you poured earlier, new items would land on top of older ones and jump the queue.

One take can be slow, but each item is moved once at most, so spread over all takes the cost stays O(1). That's called an [amortized](/#/big-o/average-and-worst) cost. Interviewers like this one because it asks for that argument as well as the code.
