record Best(int distance, String from) {}

Map<String, Best> shortestPaths(Map<String, Map<String, Integer>> roads, String start) {
    var best = new HashMap<String, Best>();
    best.put(start, new Best(0, null));
    var settled = new HashSet<String>();
    while (true) {
        var nearest = nearestOf(best, settled);
        if (nearest == null) return best;
        settled.add(nearest);
        int soFar = best.get(nearest).distance();
        roads.get(nearest).forEach((next, length) -> {
            int distance = soFar + length;
            var known = best.get(next);
            if (known == null || distance < known.distance()) {
                best.put(next, new Best(distance, nearest));
            }
        });
    }
}

String nearestOf(Map<String, Best> best, Set<String> settled) {
    return best.keySet().stream()
            .filter(place -> !settled.contains(place))
            .min(Comparator.comparingInt(place -> best.get(place).distance()))
            .orElse(null);
}

String pathTo(String place, Map<String, Best> best) {
    var from = best.get(place).from();
    return from == null ? place : pathTo(from, best) + ", " + place;
}

void main() {
    var roads = new TreeMap<>(Map.of(
            "Ashford", Map.of("Brook", 4, "Clay", 1),
            "Brook", Map.of("Dunmore", 5),
            "Clay", Map.of("Brook", 2, "Dunmore", 8),
            "Dunmore", Map.<String, Integer>of(),
            "Elm", Map.of("Ashford", 3)));
    var best = shortestPaths(roads, "Ashford");
    for (var place : roads.keySet()) {
        var found = best.get(place);
        IO.println(found == null
                ? place + ": no way there"
                : place + ", " + found.distance() + " km: " + pathTo(place, best));
    }
}
