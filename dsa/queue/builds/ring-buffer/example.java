class RingQueue<T> {
    private Object[] block = new Object[4];
    private int start = 0;
    private int length = 0;

    int length() {
        return length;
    }

    void enqueue(T item) {
        if (length == block.length) grow();
        block[slot(length)] = item;
        length++;
    }

    @SuppressWarnings("unchecked")
    T dequeue() {
        if (length == 0) throw new NoSuchElementException("The queue is empty");
        T item = (T) block[start];
        block[start] = null;
        start = slot(1);
        length--;
        return item;
    }

    /** What each slot of the block holds, to show how the queue wraps around. */
    String slots() {
        var text = new StringJoiner(" ");
        for (var item : block) text.add(Objects.toString(item, "-"));
        return text.toString();
    }

    /** The slot that is this many places behind the front. */
    private int slot(int offset) {
        return (start + offset) % block.length;
    }

    private void grow() {
        var bigger = new Object[block.length * 2];
        for (int i = 0; i < length; i++) bigger[i] = block[slot(i)];
        block = bigger;
        start = 0;
    }
}

void main() {
    var jobs = new RingQueue<String>();
    for (var job : List.of("A", "B", "C", "D")) jobs.enqueue(job);
    IO.println("Slots: " + jobs.slots());

    IO.println("Took " + jobs.dequeue() + " and " + jobs.dequeue());
    jobs.enqueue("E");
    IO.println("Slots: " + jobs.slots());

    jobs.enqueue("F");
    jobs.enqueue("G");
    IO.println("Slots: " + jobs.slots());
    IO.println("Next is " + jobs.dequeue() + ", " + jobs.length() + " left");
}
