class LinkedQueue<T> {
    private Node<T> first;
    private Node<T> last;

    boolean isEmpty() {
        return first == null;
    }

    void enqueue(T item) {
        var node = new Node<>(item);
        if (last == null) first = node;
        else last.next = node;
        last = node;
    }

    T dequeue() {
        if (first == null) throw new NoSuchElementException("The queue is empty");
        T item = first.item;
        first = first.next;
        if (first == null) last = null;
        return item;
    }
}

static class Node<T> {
    final T item;
    Node<T> next;

    Node(T item) {
        this.item = item;
    }
}

void main() {
    var orders = new LinkedQueue<String>();
    orders.enqueue("soup");
    IO.println("Serving " + orders.dequeue());

    orders.enqueue("salad");
    orders.enqueue("bread");
    while (!orders.isEmpty()) IO.println("Serving " + orders.dequeue());

    try {
        orders.dequeue();
    } catch (NoSuchElementException error) {
        IO.println(error.getMessage());
    }
}
