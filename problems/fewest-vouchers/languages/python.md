`math.inf` is larger than any number, and adding 1 to it changes nothing. It's a `float`, so the solution converts the answer back to an `int`.

`min` raises a `ValueError` if there's nothing to compare. That happens when every voucher is larger than the amount, and `default` is the result in that case.

The check `value <= part` matters, because a negative index doesn't raise an error. It counts from the end of the list, so the solution would use the answer for a wrong amount.
