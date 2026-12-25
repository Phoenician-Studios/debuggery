class DoublyLinkedList<T> {
    private final Node<T> ends = new Node<>(null);

    Node<T> addFirst(T value) {
        return insertAfter(ends, new Node<>(value));
    }

    Node<T> addLast(T value) {
        return insertAfter(ends.previous, new Node<>(value));
    }

    /** The node has to be in this list. */
    void remove(Node<T> node) {
        node.previous.next = node.next;
        node.next.previous = node.previous;
    }

    void moveToFront(Node<T> node) {
        remove(node);
        insertAfter(ends, node);
    }

    private Node<T> insertAfter(Node<T> place, Node<T> node) {
        node.previous = place;
        node.next = place.next;
        place.next.previous = node;
        place.next = node;
        return node;
    }

    @Override
    public String toString() {
        var text = new StringJoiner(" <-> ");
        for (var node = ends.next; node != ends; node = node.next) {
            text.add(node.value.toString());
        }
        return text.toString();
    }
}

static class Node<T> {
    final T value;
    Node<T> previous = this;
    Node<T> next = this;

    Node(T value) {
        this.value = value;
    }
}

void main() {
    var recent = new DoublyLinkedList<String>();
    var notes = recent.addLast("notes");
    var photos = recent.addLast("photos");
    recent.addLast("music");
    recent.addFirst("mail");
    IO.println("Start: " + recent);

    recent.moveToFront(photos);
    IO.println("Photos opened: " + recent);

    recent.remove(notes);
    IO.println("Notes closed: " + recent);
}
