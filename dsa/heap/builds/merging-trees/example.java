static class Node {
    final int item;
    Node left;
    Node right;

    Node(int item) {
        this.item = item;
    }
}

Node merge(Node a, Node b) {
    if (a == null) return b;
    if (b == null) return a;
    var top = a.item <= b.item ? a : b;
    var other = top == a ? b : a;
    var merged = merge(top.right, other);
    top.right = top.left;
    top.left = merged;
    return top;
}

class MergingHeap {
    private Node top;

    boolean isEmpty() {
        return top == null;
    }

    void push(int item) {
        top = merge(top, new Node(item));
    }

    int pop() {
        if (top == null) throw new NoSuchElementException("The heap is empty");
        int item = top.item;
        top = merge(top.left, top.right);
        return item;
    }

    /** Takes everything from the other heap, which is empty afterwards. */
    void absorb(MergingHeap other) {
        top = merge(top, other.top);
        other.top = null;
    }
}

MergingHeap heapOf(int... items) {
    var heap = new MergingHeap();
    for (int item : items) heap.push(item);
    return heap;
}

void main() {
    var morning = heapOf(9, 4, 7);
    var evening = heapOf(8, 1, 6);
    IO.println("First in the morning: " + morning.pop());

    morning.absorb(evening);
    var rest = new StringJoiner(" ");
    while (!morning.isEmpty()) rest.add(String.valueOf(morning.pop()));
    IO.println("Both together: " + rest);
    IO.println("Evening is " + (evening.isEmpty() ? "empty" : "not empty"));
}
