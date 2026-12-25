record Road(String from, String to, int cost) {}

Map<String, Integer> cheapestFrom(String start, List<String> places, List<Road> roads) {
    var costs = new HashMap<String, Integer>();
    costs.put(start, 0);
    for (int round = 1; round <= places.size(); round++) {
        boolean improved = false;
        for (var road : roads) {
            if (!costs.containsKey(road.from())) continue;
            int cost = costs.get(road.from()) + road.cost();
            if (cost < costs.getOrDefault(road.to(), Integer.MAX_VALUE)) {
                costs.put(road.to(), cost);
                improved = true;
            }
        }
        if (!improved) return costs;
    }
    throw new IllegalArgumentException("There's a loop that keeps getting cheaper");
}

void main() {
    var places = List.of("home", "hill", "valley", "work");
    var roads = new ArrayList<>(List.of(
            new Road("valley", "work", 5),
            new Road("home", "valley", 3),
            new Road("home", "hill", 6),
            new Road("hill", "valley", -4)));
    var costs = cheapestFrom("home", places, roads);
    var lines = places.stream().map(place -> place + " " + costs.get(place)).toList();
    IO.println("Battery used: " + String.join(", ", lines));

    roads.add(new Road("valley", "hill", 3));
    try {
        cheapestFrom("home", places, roads);
    } catch (IllegalArgumentException e) {
        IO.println(e.getMessage());
    }
}
