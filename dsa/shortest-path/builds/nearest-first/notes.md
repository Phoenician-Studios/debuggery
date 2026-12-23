Repeat two steps. Pick the nearest place that isn't settled yet, and settle it. Then see whether the roads leaving it give a shorter way to its neighbours.

Brook shows why the order matters. The direct road takes 4, but going through Clay takes 3. Clay is nearer, so it's settled first and Brook's distance is corrected before Brook has its turn.

This version finds the nearest place by looking at all of them, which is O(V) each time. It's short and good enough for a few hundred places, and on a graph where nearly everything is connected it's as fast as the version with a heap. The language section below has the other one.
