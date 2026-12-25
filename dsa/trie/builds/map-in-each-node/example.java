class TrieNode {
    final Map<Character, TrieNode> children = new HashMap<>();
    boolean isWord;
}

class Trie {
    private final TrieNode root = new TrieNode();

    void add(String word) {
        var node = root;
        for (char letter : word.toCharArray()) {
            node = node.children.computeIfAbsent(letter, _ -> new TrieNode());
        }
        node.isWord = true;
    }

    boolean has(String word) {
        var node = walk(word);
        return node != null && node.isWord;
    }

    List<String> startingWith(String prefix) {
        var found = new ArrayList<String>();
        var start = walk(prefix);
        if (start != null) collect(start, prefix, found);
        Collections.sort(found);
        return found;
    }

    private void collect(TrieNode node, String word, List<String> found) {
        if (node.isWord) found.add(word);
        node.children.forEach((letter, child) -> collect(child, word + letter, found));
    }

    private TrieNode walk(String letters) {
        var node = root;
        for (char letter : letters.toCharArray()) {
            node = node.children.get(letter);
            if (node == null) return null;
        }
        return node;
    }
}

void main() {
    var trie = new Trie();
    for (var word : List.of("cat", "care", "card", "car", "dog")) trie.add(word);

    IO.println("Has car: " + trie.has("car"));
    IO.println("Has ca: " + trie.has("ca"));
    for (var prefix : List.of("car", "x")) {
        var words = String.join(" ", trie.startingWith(prefix));
        IO.println("Starting with " + prefix + ": " + (words.isEmpty() ? "none" : words));
    }
}
