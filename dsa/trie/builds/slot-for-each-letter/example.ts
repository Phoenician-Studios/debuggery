const letters = 26;
const slotOf = (letter: string) => letter.charCodeAt(0) - 'a'.charCodeAt(0);
const isAToZ = (text: string) => /^[a-z]*$/.test(text);

class Trie {
  readonly #next: number[] = Array(letters).fill(0);
  readonly #isWord: boolean[] = [false];

  add(word: string): void {
    if (!isAToZ(word)) throw new Error(`"${word}" isn't in a to z`);
    let node = 0;
    for (const letter of word) {
      const slot = node * letters + slotOf(letter);
      if (this.#next[slot] === 0) this.#next[slot] = this.#addNode();
      node = this.#next[slot];
    }
    this.#isWord[node] = true;
  }

  has(word: string): boolean {
    const node = this.#walk(word);
    return node !== undefined && this.#isWord[node];
  }

  startingWith(prefix: string): string[] {
    const found: string[] = [];
    const collect = (node: number, word: string) => {
      if (this.#isWord[node]) found.push(word);
      for (let letter = 0; letter < letters; letter += 1) {
        const child = this.#next[node * letters + letter];
        if (child !== 0) collect(child, word + String.fromCharCode(97 + letter));
      }
    };
    const start = this.#walk(prefix);
    if (start !== undefined) collect(start, prefix);
    return found;
  }

  toString(): string {
    return `Nodes: ${this.#isWord.length}, slots: ${this.#next.length}`;
  }

  #addNode(): number {
    this.#next.push(...Array<number>(letters).fill(0));
    return this.#isWord.push(false) - 1;
  }

  #walk(path: string): number | undefined {
    if (!isAToZ(path)) return undefined;
    let node = 0;
    for (const letter of path) {
      node = this.#next[node * letters + slotOf(letter)];
      if (node === 0) return undefined;
    }
    return node;
  }
}

const trie = new Trie();
for (const word of ['cat', 'care', 'card', 'car', 'dog']) trie.add(word);

console.log(`Has car: ${trie.has('car')}`);
console.log(`Has ca: ${trie.has('ca')}`);
console.log(`Starting with car: ${trie.startingWith('car').join(' ')}`);
console.log(`${trie}`);
try {
  trie.add('Car');
} catch (error) {
  console.log((error as Error).message);
}
