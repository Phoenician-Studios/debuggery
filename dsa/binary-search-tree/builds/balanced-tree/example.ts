interface TreeNode {
  value: number;
  height: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

const heightOf = (node: TreeNode | null) => node?.height ?? 0;
const balanceFactorOf = (node: TreeNode) => heightOf(node.left) - heightOf(node.right);

function updateHeight(node: TreeNode): void {
  node.height = 1 + Math.max(heightOf(node.left), heightOf(node.right));
}

function rotateRight(parent: TreeNode, child: TreeNode): TreeNode {
  parent.left = child.right;
  child.right = parent;
  updateHeight(parent);
  updateHeight(child);
  return child;
}

function rotateLeft(parent: TreeNode, child: TreeNode): TreeNode {
  parent.right = child.left;
  child.left = parent;
  updateHeight(parent);
  updateHeight(child);
  return child;
}

function balance(node: TreeNode): TreeNode {
  const { left, right } = node;
  if (left && balanceFactorOf(node) > 1) {
    if (left.right && balanceFactorOf(left) < 0) node.left = rotateLeft(left, left.right);
    return rotateRight(node, node.left ?? left);
  }
  if (right && balanceFactorOf(node) < -1) {
    if (right.left && balanceFactorOf(right) > 0) node.right = rotateRight(right, right.left);
    return rotateLeft(node, node.right ?? right);
  }
  return node;
}

function add(node: TreeNode | null, value: number): TreeNode {
  if (!node) return { value, height: 1, left: null, right: null };
  if (value < node.value) node.left = add(node.left, value);
  if (value > node.value) node.right = add(node.right, value);
  updateHeight(node);
  return balance(node);
}

/** The tree on one line, with each node's children in brackets after it. */
function draw(node: TreeNode | null): string {
  if (!node) return '-';
  if (!node.left && !node.right) return `${node.value}`;
  return `${node.value}(${draw(node.left)} ${draw(node.right)})`;
}

let tree: TreeNode | null = null;
for (let value = 1; value <= 7; value += 1) {
  tree = add(tree, value);
  console.log(`Add ${value}: ${draw(tree)}`);
}

let inside: TreeNode | null = null;
for (const value of [30, 10, 20]) inside = add(inside, value);
console.log(`30, 10, 20: ${draw(inside)}`);
