class Graph {
  readonly #neighbors = new Map<string, string[]>();

  constructor(nodes: readonly string[]) {
    for (const node of nodes) this.#neighbors.set(node, []);
  }

  connect(a: string, b: string): void {
    this.#listOf(a).push(b);
    this.#listOf(b).push(a);
  }

  hasEdge(a: string, b: string): boolean {
    return this.#listOf(a).includes(b);
  }

  neighbors(node: string): readonly string[] {
    return this.#listOf(node);
  }

  get entries(): number {
    return [...this.#neighbors.values()].reduce((total, list) => total + list.length, 0);
  }

  #listOf(node: string): string[] {
    const list = this.#neighbors.get(node);
    if (!list) throw new Error(`There's no ${node}`);
    return list;
  }
}

const roads = new Graph(['Ashford', 'Brook', 'Clay', 'Dunmore', 'Elm']);
roads.connect('Ashford', 'Brook');
roads.connect('Ashford', 'Clay');
roads.connect('Clay', 'Dunmore');

console.log(`Next to Ashford: ${roads.neighbors('Ashford').join(' ')}`);
console.log(`Road between Brook and Clay: ${roads.hasEdge('Brook', 'Clay')}`);
console.log(`Road between Clay and Ashford: ${roads.hasEdge('Clay', 'Ashford')}`);
console.log(`Next to Elm: ${roads.neighbors('Elm').join(' ') || 'nothing'}`);
console.log(`Entries stored: ${roads.entries}`);
