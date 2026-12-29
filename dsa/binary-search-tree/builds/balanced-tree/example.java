static class Node {
    final int value;
    int height = 1;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

int heightOf(Node node) {
    return node == null ? 0 : node.height;
}

int balanceFactorOf(Node node) {
    return heightOf(node.left) - heightOf(node.right);
}

void updateHeight(Node node) {
    node.height = 1 + Math.max(heightOf(node.left), heightOf(node.right));
}

Node rotateRight(Node parent) {
    var child = parent.left;
    parent.left = child.right;
    child.right = parent;
    updateHeight(parent);
    updateHeight(child);
    return child;
}

Node rotateLeft(Node parent) {
    var child = parent.right;
    parent.right = child.left;
    child.left = parent;
    updateHeight(parent);
    updateHeight(child);
    return child;
}

Node balance(Node node) {
    if (balanceFactorOf(node) > 1) {
        if (balanceFactorOf(node.left) < 0) node.left = rotateLeft(node.left);
        return rotateRight(node);
    }
    if (balanceFactorOf(node) < -1) {
        if (balanceFactorOf(node.right) > 0) node.right = rotateRight(node.right);
        return rotateLeft(node);
    }
    return node;
}

Node add(Node node, int value) {
    if (node == null) return new Node(value);
    if (value < node.value) node.left = add(node.left, value);
    if (value > node.value) node.right = add(node.right, value);
    updateHeight(node);
    return balance(node);
}

/** The tree on one line, with each node's children in brackets after it. */
String draw(Node node) {
    if (node == null) return "-";
    if (node.left == null && node.right == null) return "" + node.value;
    return node.value + "(" + draw(node.left) + " " + draw(node.right) + ")";
}

void main() {
    Node tree = null;
    for (int value = 1; value <= 7; value++) {
        tree = add(tree, value);
        IO.println("Add " + value + ": " + draw(tree));
    }

    Node inside = null;
    for (int value : List.of(30, 10, 20)) inside = add(inside, value);
    IO.println("30, 10, 20: " + draw(inside));
}
