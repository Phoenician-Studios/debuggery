This one never looks for a match. It takes a yes-or-no question and finds the first number where the answer is yes. The answer has to stay yes from there on.

Here `high` is a position that might be the answer, or one past the end. When the middle says yes, it might be the first yes, so keep it: `high = middle`. When it says no, drop it: `low = middle + 1`. The loop stops when both meet, and that's your answer.

One function covers a lot. "First item that's at least 8" and "first item above 8" give you both ends of a run of eights. The last example has no list to search. It tries van sizes, because if a van is big enough, every larger one is too.
