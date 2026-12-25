interface TreeNode {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

class SearchTree {
  #root: TreeNode | null = null;

  add(value: number): void {
    this.#root = addTo(this.#root, value);
  }

  remove(value: number): void {
    this.#root = removeFrom(this.#root, value);
  }

  has(value: number): boolean {
    let node = this.#root;
    while (node && node.value !== value) node = value < node.value ? node.left : node.right;
    return node !== null;
  }

  get values(): number[] {
    const values: number[] = [];
    collectInOrder(this.#root, values);
    return values;
  }

  get height(): number {
    return heightOf(this.#root);
  }
}

function addTo(node: TreeNode | null, value: number): TreeNode {
  if (!node) return { value, left: null, right: null };
  if (value < node.value) node.left = addTo(node.left, value);
  if (value > node.value) node.right = addTo(node.right, value);
  return node;
}

function removeFrom(node: TreeNode | null, value: number): TreeNode | null {
  if (!node) return null;
  if (value < node.value) node.left = removeFrom(node.left, value);
  else if (value > node.value) node.right = removeFrom(node.right, value);
  else if (!node.left) return node.right;
  else if (!node.right) return node.left;
  else {
    node.value = smallestIn(node.right);
    node.right = removeFrom(node.right, node.value);
  }
  return node;
}

function smallestIn(node: TreeNode): number {
  while (node.left) node = node.left;
  return node.value;
}

function collectInOrder(node: TreeNode | null, values: number[]): void {
  if (!node) return;
  collectInOrder(node.left, values);
  values.push(node.value);
  collectInOrder(node.right, values);
}

function heightOf(node: TreeNode | null): number {
  return node ? 1 + Math.max(heightOf(node.left), heightOf(node.right)) : 0;
}

const tree = new SearchTree();
for (const value of [50, 30, 70, 20, 40, 60]) tree.add(value);
console.log(`Values: ${tree.values.join(' ')}`);
console.log(`Has 40: ${tree.has(40) ? 'yes' : 'no'}, has 45: ${tree.has(45) ? 'yes' : 'no'}`);

tree.remove(50);
console.log(`Without 50: ${tree.values.join(' ')}`);
console.log(`Height: ${tree.height}`);

const sorted = new SearchTree();
for (let value = 1; value <= 7; value += 1) sorted.add(value);
console.log(`Height after adding 1 to 7 in order: ${sorted.height}`);
