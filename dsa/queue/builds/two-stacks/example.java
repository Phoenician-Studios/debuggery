class TwoStackQueue<T> {
    private final Deque<T> arriving = new ArrayDeque<>();
    private final Deque<T> leaving = new ArrayDeque<>();

    void enqueue(T item) {
        arriving.push(item);
    }

    T dequeue() {
        if (leaving.isEmpty()) refill();
        if (leaving.isEmpty()) throw new NoSuchElementException("The queue is empty");
        return leaving.pop();
    }

    private void refill() {
        IO.println("Moving " + arriving.size() + " to the other stack");
        while (!arriving.isEmpty()) leaving.push(arriving.pop());
    }
}

void main() {
    var calls = new TwoStackQueue<String>();
    calls.enqueue("Ana");
    calls.enqueue("Bo");
    calls.enqueue("Cy");
    IO.println("Answering " + calls.dequeue());

    calls.enqueue("Dee");
    IO.println("Answering " + calls.dequeue());
    IO.println("Answering " + calls.dequeue());
    IO.println("Answering " + calls.dequeue());
}
