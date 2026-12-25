Dijkstra's algorithm repeats two steps. It settles the nearest place that isn't settled yet, and then it checks whether the roads from there shorten the way to the neighbors.

Brook shows why the order matters. The direct road from Ashford is 4 km long, and the way through Clay takes only 3 km. Clay is nearer than Brook, so it's settled first, and Brook's distance is corrected before Brook has its turn.

To find the nearest place, this version looks at all of them, which takes O(V) each time. It's short, and fast enough for a few hundred places. In a graph where nearly everything is connected, it's even as fast as a version with a heap. The section about your language shows that one.
