This version doesn't look for a match. It takes a yes-or-no question and finds the first number where the answer is yes. From there on, the answer has to stay yes.

Here the range is half-open, and `high` itself is never tested. It's either a number that's known to fit, or the one after the last, which stands for "none of them fit". If the answer for the middle is yes, it might be the first yes, so it stays in the range: `high = middle`. If it's no, it's left out: `low = middle + 1`. The loop ends when the two meet, and that's the answer.

The same function answers many questions. "The first age that's at least 8" and "the first age above 8" give you both ends of the group of eights, and so also how many there are. The two are known as the lower bound and the upper bound.

The last example has no list at all. A van has to deliver five boxes in three trips at most, and the search goes through the possible sizes of the van. That works because every van that's larger than one that's large enough also does the job.
