class LinkedList<T> {
    private Node<T> head;
    private Node<T> tail;

    void prepend(T value) {
        head = new Node<>(value, head);
        if (tail == null) tail = head;
    }

    void append(T value) {
        var node = new Node<>(value, null);
        if (tail == null) head = node;
        else tail.next = node;
        tail = node;
    }

    /** Removes the first match. Returns whether there was one. */
    boolean remove(T value) {
        Node<T> previous = null;
        var node = head;
        while (node != null && !Objects.equals(node.value, value)) {
            previous = node;
            node = node.next;
        }
        if (node == null) return false;

        if (previous == null) head = node.next;
        else previous.next = node.next;
        if (node == tail) tail = previous;
        return true;
    }

    void reverse() {
        Node<T> previous = null;
        var node = head;
        tail = head;
        while (node != null) {
            var next = node.next;
            node.next = previous;
            previous = node;
            node = next;
        }
        head = previous;
    }

    @Override
    public String toString() {
        var text = new StringJoiner(" -> ");
        for (var node = head; node != null; node = node.next) text.add(node.value.toString());
        return text.toString();
    }
}

static class Node<T> {
    final T value;
    Node<T> next;

    Node(T value, Node<T> next) {
        this.value = value;
        this.next = next;
    }
}

void main() {
    var stops = new LinkedList<String>();
    stops.append("Park");
    stops.append("Museum");
    stops.append("Harbor");
    stops.prepend("Station");
    IO.println("Route: " + stops);

    stops.remove("Harbor");
    stops.append("Market");
    IO.println("Harbor replaced: " + stops);

    stops.reverse();
    IO.println("Way back: " + stops);
}
