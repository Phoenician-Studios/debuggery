class MinHeap {
    private final List<Integer> items;

    MinHeap(List<Integer> items) {
        this.items = new ArrayList<>(items);
        for (int i = items.size() / 2 - 1; i >= 0; i--) siftDown(i);
    }

    int size() {
        return items.size();
    }

    void push(int item) {
        items.add(item);
        siftUp(items.size() - 1);
    }

    int pop() {
        if (items.isEmpty()) throw new NoSuchElementException("The heap is empty");
        Collections.swap(items, 0, size() - 1);
        int smallest = items.removeLast();
        siftDown(0);
        return smallest;
    }

    @Override
    public String toString() {
        return spaced(items);
    }

    private void siftUp(int index) {
        while (index > 0) {
            int parent = (index - 1) / 2;
            if (items.get(parent) <= items.get(index)) return;
            Collections.swap(items, index, parent);
            index = parent;
        }
    }

    private void siftDown(int index) {
        while (true) {
            int smallest = index;
            for (int child = 2 * index + 1; child <= 2 * index + 2; child++) {
                if (child < size() && items.get(child) < items.get(smallest)) smallest = child;
            }
            if (smallest == index) return;
            Collections.swap(items, index, smallest);
            index = smallest;
        }
    }
}

String spaced(List<Integer> items) {
    return String.join(" ", items.stream().map(String::valueOf).toList());
}

void main() {
    var heap = new MinHeap(List.of(9, 4, 7, 1, 8, 2));
    IO.println("Inside: " + heap);

    heap.push(3);
    IO.println("After adding 3: " + heap);

    var taken = new ArrayList<Integer>();
    while (heap.size() > 0) taken.add(heap.pop());
    IO.println("Taken out: " + spaced(taken));
}
