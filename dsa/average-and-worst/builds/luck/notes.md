Looking through a list for one item can take one step or a hundred. All of these are true at once:

- **Best case:** it's first. O(1).
- **Worst case:** it's last, or not there. O(n).
- **Average:** if it's equally likely to be anywhere, about half the list. Half of n is still O(n).

The best case is hardly ever worth mentioning. If you give one number, give the worst case. If the average is much better, as with a hash map, give both and say which is which.
