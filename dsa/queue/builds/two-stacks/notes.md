A stack gives items back in reverse. Pour one stack into another and you reverse them again, so they come out in the order they went in.

New items go on the `arriving` stack. To take one, pop from `leaving`. Only when `leaving` is empty do you pour everything from `arriving` into it. If you poured earlier, new items would land on top of older ones and jump the queue.

One take can be slow, but each item is moved once at most, so the average stays O(1). Interviewers like this one because it asks for the averaging argument as well as the code.
