class Graph {
    private final Map<String, List<String>> neighbors = new HashMap<>();

    Graph(List<String> nodes) {
        for (var node : nodes) neighbors.put(node, new ArrayList<>());
    }

    void connect(String a, String b) {
        listOf(a).add(b);
        listOf(b).add(a);
    }

    boolean hasEdge(String a, String b) {
        return listOf(a).contains(b);
    }

    List<String> neighbors(String node) {
        return Collections.unmodifiableList(listOf(node));
    }

    int entries() {
        return neighbors.values().stream().mapToInt(List::size).sum();
    }

    private List<String> listOf(String node) {
        var list = neighbors.get(node);
        if (list == null) throw new NoSuchElementException("There's no " + node);
        return list;
    }
}

void main() {
    var roads = new Graph(List.of("Ashford", "Brook", "Clay", "Dunmore", "Elm"));
    roads.connect("Ashford", "Brook");
    roads.connect("Ashford", "Clay");
    roads.connect("Clay", "Dunmore");

    IO.println("Next to Ashford: " + String.join(" ", roads.neighbors("Ashford")));
    IO.println("Road between Brook and Clay: " + roads.hasEdge("Brook", "Clay"));
    IO.println("Road between Clay and Ashford: " + roads.hasEdge("Clay", "Ashford"));
    var nextToElm = String.join(" ", roads.neighbors("Elm"));
    IO.println("Next to Elm: " + (nextToElm.isEmpty() ? "nothing" : nextToElm));
    IO.println("Entries stored: " + roads.entries());
}
