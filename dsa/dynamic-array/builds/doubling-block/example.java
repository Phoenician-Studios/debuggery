class DynamicArray<T> {
    private Object[] block = new Object[2];
    private int length = 0;

    int length() {
        return length;
    }

    int capacity() {
        return block.length;
    }

    @SuppressWarnings("unchecked")
    T get(int index) {
        check(index);
        return (T) block[index];
    }

    void append(T item) {
        insert(length, item);
    }

    void insert(int index, T item) {
        if (index != length) check(index);
        if (length == capacity()) grow();
        for (int i = length; i > index; i--) {
            block[i] = block[i - 1];
        }
        block[index] = item;
        length++;
    }

    T remove(int index) {
        T removed = get(index);
        for (int i = index; i < length - 1; i++) {
            block[i] = block[i + 1];
        }
        length--;
        block[length] = null;
        return removed;
    }

    private void grow() {
        var bigger = new Object[capacity() * 2];
        for (int i = 0; i < length; i++) bigger[i] = block[i];
        block = bigger;
    }

    private void check(int index) {
        if (index < 0 || index >= length) {
            throw new IndexOutOfBoundsException("No item at " + index + ", length is " + length);
        }
    }
}

void main() {
    var cities = new DynamicArray<String>();
    for (var city : List.of("Lagos", "Lima", "Oslo", "Pune", "Quito")) {
        cities.append(city);
        IO.println(cities.length() + " of " + cities.capacity() + " slots used");
    }

    cities.insert(1, "Leeds");
    IO.println("Position 1: " + cities.get(1) + ", position 2: " + cities.get(2));
    IO.println("Removed " + cities.remove(0) + ", first is now " + cities.get(0));

    try {
        cities.get(7);
    } catch (IndexOutOfBoundsException error) {
        IO.println(error.getMessage());
    }
}
