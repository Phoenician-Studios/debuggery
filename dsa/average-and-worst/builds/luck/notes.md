To find one of 100 lockers, this function looks at them one after the other, which is called a linear search. How many steps that takes depends on where the locker is:

- **Best case:** it's the first one. That's O(1), and it's hardly ever worth mentioning.
- **Worst case:** it's the last one, or it isn't there. That's O(n).
- **Average:** if it's equally likely to be anywhere, you look at about half of them. Half of n is still O(n).

If you give only one of them, give the worst case. When the average is much better, as with a hash map, give both and say which is which.
