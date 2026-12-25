class SearchTree {
    private Node root;

    void add(int value) {
        root = addTo(root, value);
    }

    void remove(int value) {
        root = removeFrom(root, value);
    }

    boolean has(int value) {
        var node = root;
        while (node != null && node.value != value) {
            node = value < node.value ? node.left : node.right;
        }
        return node != null;
    }

    List<Integer> values() {
        var values = new ArrayList<Integer>();
        collectInOrder(root, values);
        return values;
    }

    int height() {
        return heightOf(root);
    }
}

static class Node {
    int value;
    Node left;
    Node right;

    Node(int value) {
        this.value = value;
    }
}

Node addTo(Node node, int value) {
    if (node == null) return new Node(value);
    if (value < node.value) node.left = addTo(node.left, value);
    if (value > node.value) node.right = addTo(node.right, value);
    return node;
}

Node removeFrom(Node node, int value) {
    if (node == null) return null;
    if (value < node.value) node.left = removeFrom(node.left, value);
    else if (value > node.value) node.right = removeFrom(node.right, value);
    else if (node.left == null) return node.right;
    else if (node.right == null) return node.left;
    else {
        node.value = smallestIn(node.right);
        node.right = removeFrom(node.right, node.value);
    }
    return node;
}

int smallestIn(Node node) {
    while (node.left != null) node = node.left;
    return node.value;
}

void collectInOrder(Node node, List<Integer> values) {
    if (node == null) return;
    collectInOrder(node.left, values);
    values.add(node.value);
    collectInOrder(node.right, values);
}

int heightOf(Node node) {
    return node == null ? 0 : 1 + Math.max(heightOf(node.left), heightOf(node.right));
}

String spaced(List<Integer> values) {
    return String.join(" ", values.stream().map(String::valueOf).toList());
}

void main() {
    var tree = new SearchTree();
    for (int value : List.of(50, 30, 70, 20, 40, 60)) tree.add(value);
    IO.println("Values: " + spaced(tree.values()));
    var has40 = tree.has(40) ? "yes" : "no";
    var has45 = tree.has(45) ? "yes" : "no";
    IO.println("Has 40: " + has40 + ", has 45: " + has45);

    tree.remove(50);
    IO.println("Without 50: " + spaced(tree.values()));
    IO.println("Height: " + tree.height());

    var sorted = new SearchTree();
    for (int value = 1; value <= 7; value++) sorted.add(value);
    IO.println("Height after adding 1 to 7 in order: " + sorted.height());
}
