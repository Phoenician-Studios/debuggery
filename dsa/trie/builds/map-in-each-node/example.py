class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_word = False


class Trie:
    def __init__(self) -> None:
        self._root = TrieNode()

    def add(self, word: str) -> None:
        node = self._root
        for letter in word:
            if letter not in node.children:
                node.children[letter] = TrieNode()
            node = node.children[letter]
        node.is_word = True

    def __contains__(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and node.is_word

    def starting_with(self, prefix: str) -> list[str]:
        found: list[str] = []

        def collect(node: TrieNode, word: str) -> None:
            if node.is_word:
                found.append(word)
            for letter, child in node.children.items():
                collect(child, word + letter)

        start = self._walk(prefix)
        if start:
            collect(start, prefix)
        return sorted(found)

    def _walk(self, letters: str) -> TrieNode | None:
        node = self._root
        for letter in letters:
            if letter not in node.children:
                return None
            node = node.children[letter]
        return node


trie = Trie()
for word in ["cat", "care", "card", "car", "dog"]:
    trie.add(word)

print(f"Has car: {str('car' in trie).lower()}")
print(f"Has ca: {str('ca' in trie).lower()}")
for prefix in ["car", "x"]:
    print(f"Starting with {prefix}: {' '.join(trie.starting_with(prefix)) or 'none'}")
