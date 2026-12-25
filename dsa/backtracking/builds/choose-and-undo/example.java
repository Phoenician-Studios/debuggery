record Item(String name, int price) {}

class Shopping {
    private final List<Item> items;
    private final List<List<String>> answers = new ArrayList<>();
    private final List<String> chosen = new ArrayList<>();

    Shopping(List<Item> items) {
        this.items = items;
    }

    List<List<String>> waysToSpend(int total) {
        answers.clear();
        choose(0, total);
        return List.copyOf(answers);
    }

    private void choose(int start, int left) {
        if (left == 0) {
            answers.add(List.copyOf(chosen));
            return;
        }
        for (int i = start; i < items.size(); i++) {
            var item = items.get(i);
            if (item.price() > left) continue;
            chosen.add(item.name());
            choose(i + 1, left - item.price());
            chosen.removeLast();
        }
    }
}

void main() {
    var items = List.of(
            new Item("bread", 3),
            new Item("cheese", 5),
            new Item("jam", 4),
            new Item("milk", 2),
            new Item("tea", 6));
    for (var way : new Shopping(items).waysToSpend(9)) {
        IO.println("Costs 9: " + String.join(", ", way));
    }
}
