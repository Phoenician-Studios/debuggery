static final int BLOCK_SIZE = 4;

class BlockList<T> {
    private final List<Object[]> blocks = new ArrayList<>();
    private int length = 0;

    int length() {
        return length;
    }

    int blockCount() {
        return blocks.size();
    }

    void append(T item) {
        if (length == blocks.size() * BLOCK_SIZE) blocks.add(new Object[BLOCK_SIZE]);
        var place = locate(length);
        blocks.get(place.block())[place.slot()] = item;
        length++;
    }

    @SuppressWarnings("unchecked")
    T get(int index) {
        if (index < 0 || index >= length) {
            throw new IndexOutOfBoundsException("No item at " + index);
        }
        var place = locate(index);
        return (T) blocks.get(place.block())[place.slot()];
    }

    private Place locate(int index) {
        return new Place(index / BLOCK_SIZE, index % BLOCK_SIZE);
    }
}

record Place(int block, int slot) {}

void main() {
    var squares = new BlockList<Integer>();
    for (int n = 0; n < 10; n++) squares.append(n * n);

    IO.println(squares.length() + " items in " + squares.blockCount() + " blocks");
    IO.println("Item 6 is " + squares.get(6) + ", in block 1 at slot 2");
    IO.println("Item 9 is " + squares.get(9) + ", in block 2 at slot 1");
}
