class LinkedStack<T> {
    private Node<T> top;

    void push(T item) {
        top = new Node<>(item, top);
    }

    T pop() {
        if (top == null) throw new NoSuchElementException("The stack is empty");
        T item = top.item();
        top = top.below();
        return item;
    }

    /** A second stack with the same items. It shares the nodes, so this is O(1). */
    LinkedStack<T> copy() {
        var copy = new LinkedStack<T>();
        copy.top = top;
        return copy;
    }

    @Override
    public String toString() {
        var text = new StringJoiner(", ");
        for (var node = top; node != null; node = node.below()) text.add(node.item().toString());
        return text.toString();
    }
}

record Node<T>(T item, Node<T> below) {}

void main() {
    var edits = new LinkedStack<String>();
    edits.push("write title");
    edits.push("add photo");
    var saved = edits.copy();

    edits.push("crop photo");
    IO.println("Undo: " + edits.pop());
    IO.println("Undo: " + edits.pop());
    edits.push("add map");

    IO.println("Now: " + edits);
    IO.println("Saved: " + saved);
}
