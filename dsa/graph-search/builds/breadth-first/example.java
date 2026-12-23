final Map<String, List<String>> doors = Map.of(
        "hall", List.of("kitchen", "stairs"),
        "kitchen", List.of("hall", "garden"),
        "stairs", List.of("hall", "attic"),
        "garden", List.of("kitchen", "attic"),
        "attic", List.of("stairs", "garden"),
        "shed", List.of());

/** An empty list means there's no way there. */
List<String> shortestPath(String start, String goal) {
    var cameFrom = new HashMap<String, String>();
    cameFrom.put(start, null);
    var queue = new ArrayDeque<>(List.of(start));
    while (!queue.isEmpty()) {
        var room = queue.remove();
        if (room.equals(goal)) return pathTo(goal, cameFrom);
        for (var next : doors.get(room)) {
            if (cameFrom.containsKey(next)) continue;
            cameFrom.put(next, room);
            queue.add(next);
        }
    }
    return List.of();
}

List<String> pathTo(String goal, Map<String, String> cameFrom) {
    var path = new ArrayList<String>();
    for (var room = goal; room != null; room = cameFrom.get(room)) path.add(room);
    return path.reversed();
}

void main() {
    for (var goal : List.of("attic", "shed")) {
        var path = String.join(", ", shortestPath("hall", goal));
        IO.println("hall to " + goal + ": " + (path.isEmpty() ? "no way there" : path));
    }
}
