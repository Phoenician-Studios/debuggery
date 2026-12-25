from string import ascii_lowercase

LETTERS = len(ascii_lowercase)


class Trie:
    def __init__(self) -> None:
        self._next = [0] * LETTERS
        self._is_word = [False]

    def add(self, word: str) -> None:
        if not is_a_to_z(word):
            raise ValueError(f'"{word}" isn\'t in a to z')
        node = 0
        for letter in word:
            slot = node * LETTERS + slot_of(letter)
            if self._next[slot] == 0:
                self._next[slot] = self._add_node()
            node = self._next[slot]
        self._is_word[node] = True

    def __contains__(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and self._is_word[node]

    def starting_with(self, prefix: str) -> list[str]:
        found: list[str] = []

        def collect(node: int, word: str) -> None:
            if self._is_word[node]:
                found.append(word)
            for index, letter in enumerate(ascii_lowercase):
                child = self._next[node * LETTERS + index]
                if child != 0:
                    collect(child, word + letter)

        start = self._walk(prefix)
        if start is not None:
            collect(start, prefix)
        return found

    def __str__(self) -> str:
        return f"Nodes: {len(self._is_word)}, slots: {len(self._next)}"

    def _add_node(self) -> int:
        self._next.extend([0] * LETTERS)
        self._is_word.append(False)
        return len(self._is_word) - 1

    def _walk(self, path: str) -> int | None:
        if not is_a_to_z(path):
            return None
        node = 0
        for letter in path:
            node = self._next[node * LETTERS + slot_of(letter)]
            if node == 0:
                return None
        return node


def is_a_to_z(text: str) -> bool:
    return all(letter in ascii_lowercase for letter in text)


def slot_of(letter: str) -> int:
    return ord(letter) - ord("a")


trie = Trie()
for word in ["cat", "care", "card", "car", "dog"]:
    trie.add(word)

print(f"Has car: {str('car' in trie).lower()}")
print(f"Has ca: {str('ca' in trie).lower()}")
print("Starting with car:", *trie.starting_with("car"))
print(trie)
try:
    trie.add("Car")
except ValueError as error:
    print(error)
