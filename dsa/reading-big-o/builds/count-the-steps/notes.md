Pick the thing the code does most, and count how often it happens. Here that's looking at a guest, or at a pair of guests.

Then double the input. Looking through a list takes twice as many steps, so it's O(n). Comparing every pair takes about four times as many. That's O(n²), and it's how you can recognize the two without any algebra.

The number of pairs is n × (n - 1) / 2. Multiplied out, the largest part is n² / 2, and the half gets dropped. The next example shows why that's allowed, and the lesson on [growth](/#/lessons/math-growth) works out the formula.
