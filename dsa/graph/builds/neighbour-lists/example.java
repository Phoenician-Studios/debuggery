class Graph {
    private final Map<String, List<String>> neighbours = new HashMap<>();

    Graph(List<String> nodes) {
        for (var node : nodes) neighbours.put(node, new ArrayList<>());
    }

    void connect(String a, String b) {
        listOf(a).add(b);
        listOf(b).add(a);
    }

    boolean isConnected(String a, String b) {
        return listOf(a).contains(b);
    }

    List<String> neighbours(String node) {
        return Collections.unmodifiableList(listOf(node));
    }

    int entries() {
        return neighbours.values().stream().mapToInt(List::size).sum();
    }

    private List<String> listOf(String node) {
        var list = neighbours.get(node);
        if (list == null) throw new NoSuchElementException("There's no " + node);
        return list;
    }
}

void main() {
    var roads = new Graph(List.of("Ashford", "Brook", "Clay", "Dunmore", "Elm"));
    roads.connect("Ashford", "Brook");
    roads.connect("Ashford", "Clay");
    roads.connect("Clay", "Dunmore");

    IO.println("Next to Ashford: " + String.join(" ", roads.neighbours("Ashford")));
    IO.println("Brook to Clay: " + roads.isConnected("Brook", "Clay"));
    IO.println("Clay to Ashford: " + roads.isConnected("Clay", "Ashford"));
    var nextToElm = String.join(" ", roads.neighbours("Elm"));
    IO.println("Next to Elm: " + (nextToElm.isEmpty() ? "nothing" : nextToElm));
    IO.println("Entries stored: " + roads.entries());
}
