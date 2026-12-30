class Graph {
  readonly #numbers: ReadonlyMap<string, number>;
  readonly #cells: boolean[][];

  constructor(nodes: readonly string[]) {
    this.#numbers = new Map(nodes.map((node, number) => [node, number]));
    this.#cells = nodes.map(() => nodes.map(() => false));
  }

  connect(a: string, b: string): void {
    const [row, column] = [this.#numberOf(a), this.#numberOf(b)];
    this.#cells[row][column] = true;
    this.#cells[column][row] = true;
  }

  hasEdge(a: string, b: string): boolean {
    return this.#cells[this.#numberOf(a)][this.#numberOf(b)];
  }

  neighbors(node: string): string[] {
    const row = this.#cells[this.#numberOf(node)];
    return [...this.#numbers.keys()].filter((_, column) => row[column]);
  }

  toString(): string {
    return this.#cells
      .map((row) => row.map((connected) => (connected ? '#' : '.')).join(''))
      .join('\n');
  }

  #numberOf(node: string): number {
    const number = this.#numbers.get(node);
    if (number === undefined) throw new Error(`There's no ${node}`);
    return number;
  }
}

const roads = new Graph(['Ashford', 'Brook', 'Clay', 'Dunmore', 'Elm']);
roads.connect('Ashford', 'Brook');
roads.connect('Ashford', 'Clay');
roads.connect('Clay', 'Dunmore');

console.log(`Next to Ashford: ${roads.neighbors('Ashford').join(' ')}`);
console.log(`Road between Brook and Clay: ${roads.hasEdge('Brook', 'Clay')}`);
console.log(`Road between Clay and Ashford: ${roads.hasEdge('Clay', 'Ashford')}`);
console.log(`The grid:\n${roads}`);
