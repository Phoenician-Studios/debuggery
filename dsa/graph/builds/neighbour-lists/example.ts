class Graph {
  readonly #neighbours = new Map<string, string[]>();

  constructor(nodes: readonly string[]) {
    for (const node of nodes) this.#neighbours.set(node, []);
  }

  connect(a: string, b: string): void {
    this.#listOf(a).push(b);
    this.#listOf(b).push(a);
  }

  isConnected(a: string, b: string): boolean {
    return this.#listOf(a).includes(b);
  }

  neighbours(node: string): readonly string[] {
    return this.#listOf(node);
  }

  get entries(): number {
    return [...this.#neighbours.values()].reduce((total, list) => total + list.length, 0);
  }

  #listOf(node: string): string[] {
    const list = this.#neighbours.get(node);
    if (!list) throw new Error(`There's no ${node}`);
    return list;
  }
}

const roads = new Graph(['Ashford', 'Brook', 'Clay', 'Dunmore', 'Elm']);
roads.connect('Ashford', 'Brook');
roads.connect('Ashford', 'Clay');
roads.connect('Clay', 'Dunmore');

console.log(`Next to Ashford: ${roads.neighbours('Ashford').join(' ')}`);
console.log(`Brook to Clay: ${roads.isConnected('Brook', 'Clay')}`);
console.log(`Clay to Ashford: ${roads.isConnected('Clay', 'Ashford')}`);
console.log(`Next to Elm: ${roads.neighbours('Elm').join(' ') || 'nothing'}`);
console.log(`Entries stored: ${roads.entries}`);
