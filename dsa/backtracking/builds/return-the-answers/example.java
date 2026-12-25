record Item(String name, int price) {}

List<List<String>> waysToSpend(List<Item> items, int left) {
    if (left == 0) return List.of(List.of());
    if (items.isEmpty() || left < 0) return List.of();
    var first = items.getFirst();
    var rest = items.subList(1, items.size());

    var ways = new ArrayList<List<String>>();
    for (var way : waysToSpend(rest, left - first.price())) {
        var taking = new ArrayList<>(List.of(first.name()));
        taking.addAll(way);
        ways.add(taking);
    }
    ways.addAll(waysToSpend(rest, left));
    return ways;
}

void main() {
    var items = List.of(
            new Item("bread", 3),
            new Item("cheese", 5),
            new Item("jam", 4),
            new Item("milk", 2),
            new Item("tea", 6));
    for (var way : waysToSpend(items, 9)) {
        IO.println("Costs 9: " + String.join(", ", way));
    }
}
