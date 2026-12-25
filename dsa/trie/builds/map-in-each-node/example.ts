class TrieNode {
  readonly children = new Map<string, TrieNode>();
  isWord = false;
}

class Trie {
  readonly #root = new TrieNode();

  add(word: string): void {
    let node = this.#root;
    for (const letter of word) {
      let next = node.children.get(letter);
      if (!next) {
        next = new TrieNode();
        node.children.set(letter, next);
      }
      node = next;
    }
    node.isWord = true;
  }

  has(word: string): boolean {
    return this.#walk(word)?.isWord ?? false;
  }

  startingWith(prefix: string): string[] {
    const found: string[] = [];
    const collect = (node: TrieNode, word: string) => {
      if (node.isWord) found.push(word);
      for (const [letter, child] of node.children) collect(child, word + letter);
    };
    const start = this.#walk(prefix);
    if (start) collect(start, prefix);
    return found.sort();
  }

  #walk(letters: string): TrieNode | undefined {
    let node: TrieNode | undefined = this.#root;
    for (const letter of letters) node = node?.children.get(letter);
    return node;
  }
}

const trie = new Trie();
for (const word of ['cat', 'care', 'card', 'car', 'dog']) trie.add(word);

console.log(`Has car: ${trie.has('car')}`);
console.log(`Has ca: ${trie.has('ca')}`);
for (const prefix of ['car', 'x']) {
  console.log(`Starting with ${prefix}: ${trie.startingWith(prefix).join(' ') || 'none'}`);
}
