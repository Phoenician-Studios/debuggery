To find the Big O of some code, choose what it does most often, and count how often that happens. In this example, a host greets every guest at a party, and then introduces every guest to every other one.

Now double the number of guests. The greetings double too, so they're O(n). There are about four times as many introductions, so those are O(n²). You can recognize both in this way without any algebra.

The exact number of introductions is n × (n - 1) / 2. If you multiply that out, the part that grows fastest is n² / 2, and Big O drops the half. The next example shows why that's allowed, and the lesson on [growth](/#/lessons/math-growth) explains the formula.
