`Arrays.sort` changes the array that it gets, so the solution sorts a copy, `visits.clone()`.

`sorted[end] - sorted[start]` can't overflow here, because both are minutes of one day. With any `int`, the difference between a large positive and a large negative number can.
