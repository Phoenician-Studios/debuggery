Go through every road and improve distances where you can. Then do it again. After one round, every shortest path with one road is right. After two rounds, every one with two roads. No useful path visits a place twice, so V - 1 rounds are enough. If a round changes nothing, you can stop sooner.

The example measures battery use. Going from the hill to the valley charges the battery, so that road costs -4. Driving over the hill turns out to be cheaper than the flat road.

If a round after those still finds something cheaper, there's a loop you could drive forever and gain every time. Then "the cheapest path" has no answer, and the function says so.
