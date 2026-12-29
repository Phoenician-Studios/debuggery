class Graph {
    private final List<String> nodes;
    private final Map<String, Integer> numbers = new HashMap<>();
    private final boolean[][] cells;

    Graph(List<String> nodes) {
        this.nodes = List.copyOf(nodes);
        for (var node : nodes) numbers.put(node, numbers.size());
        cells = new boolean[nodes.size()][nodes.size()];
    }

    void connect(String a, String b) {
        cells[numberOf(a)][numberOf(b)] = true;
        cells[numberOf(b)][numberOf(a)] = true;
    }

    boolean hasEdge(String a, String b) {
        return cells[numberOf(a)][numberOf(b)];
    }

    List<String> neighbors(String node) {
        var row = cells[numberOf(node)];
        return nodes.stream().filter(other -> row[numberOf(other)]).toList();
    }

    @Override
    public String toString() {
        var lines = new StringJoiner("\n");
        for (var row : cells) {
            var line = new StringBuilder();
            for (var connected : row) line.append(connected ? '#' : '.');
            lines.add(line);
        }
        return lines.toString();
    }

    private int numberOf(String node) {
        var number = numbers.get(node);
        if (number == null) throw new NoSuchElementException("There's no " + node);
        return number;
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
    IO.println("The grid:\n" + roads);
}
