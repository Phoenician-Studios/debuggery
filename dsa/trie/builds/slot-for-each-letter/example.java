class Trie {
    private static final int LETTERS = 26;
    private int[] next = new int[4 * LETTERS];
    private final BitSet isWord = new BitSet();
    private int nodes = 1;

    void add(String word) {
        if (!word.matches("[a-z]*")) {
            throw new IllegalArgumentException("\"" + word + "\" isn't in a to z");
        }
        int node = 0;
        for (char letter : word.toCharArray()) {
            int slot = node * LETTERS + (letter - 'a');
            if (next[slot] == 0) {
                int added = addNode();
                next[slot] = added;
            }
            node = next[slot];
        }
        isWord.set(node);
    }

    boolean has(String word) {
        int node = walk(word);
        return node >= 0 && isWord.get(node);
    }

    List<String> startingWith(String prefix) {
        var found = new ArrayList<String>();
        int start = walk(prefix);
        if (start >= 0) collect(start, prefix, found);
        return found;
    }

    @Override
    public String toString() {
        return "Nodes: " + nodes + ", slots: " + nodes * LETTERS;
    }

    private void collect(int node, String word, List<String> found) {
        if (isWord.get(node)) found.add(word);
        for (int letter = 0; letter < LETTERS; letter++) {
            int child = next[node * LETTERS + letter];
            if (child != 0) collect(child, word + (char) ('a' + letter), found);
        }
    }

    private int addNode() {
        if ((nodes + 1) * LETTERS > next.length) next = Arrays.copyOf(next, next.length * 2);
        return nodes++;
    }

    private int walk(String path) {
        int node = 0;
        for (char letter : path.toCharArray()) {
            if (letter < 'a' || letter > 'z') return -1;
            node = next[node * LETTERS + (letter - 'a')];
            if (node == 0) return -1;
        }
        return node;
    }
}

void main() {
    var trie = new Trie();
    for (var word : List.of("cat", "care", "card", "car", "dog")) trie.add(word);

    IO.println("Has car: " + trie.has("car"));
    IO.println("Has ca: " + trie.has("ca"));
    IO.println("Starting with car: " + String.join(" ", trie.startingWith("car")));
    IO.println(trie);
    try {
        trie.add("Car");
    } catch (IllegalArgumentException e) {
        IO.println(e.getMessage());
    }
}
