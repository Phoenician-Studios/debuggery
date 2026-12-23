record Room(String name, List<String> doors) {}

final List<Room> rooms = List.of(
        new Room("hall", List.of("kitchen", "stairs")),
        new Room("kitchen", List.of("hall", "garden")),
        new Room("stairs", List.of("hall", "attic")),
        new Room("garden", List.of("kitchen", "attic")),
        new Room("attic", List.of("stairs", "garden")),
        new Room("shed", List.of()));
final Map<String, List<String>> doors =
        rooms.stream().collect(Collectors.toMap(Room::name, Room::doors));

void visit(String room, Set<String> seen, List<String> group) {
    seen.add(room);
    group.add(room);
    for (var next : doors.get(room)) {
        if (!seen.contains(next)) visit(next, seen, group);
    }
}

List<List<String>> groups() {
    var seen = new HashSet<String>();
    var found = new ArrayList<List<String>>();
    for (var room : rooms) {
        if (seen.contains(room.name())) continue;
        var group = new ArrayList<String>();
        visit(room.name(), seen, group);
        found.add(group);
    }
    return found;
}

void main() {
    int number = 1;
    for (var group : groups()) IO.println("Group " + number++ + ": " + String.join(", ", group));
}
