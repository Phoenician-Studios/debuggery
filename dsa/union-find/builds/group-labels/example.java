class Groups {
    private final int[] labels;
    private int count;

    Groups(int size) {
        labels = new int[size];
        Arrays.setAll(labels, item -> item);
        count = size;
    }

    int count() {
        return count;
    }

    int find(int item) {
        return labels[item];
    }

    /** Returns false when they were already together. */
    boolean union(int a, int b) {
        int from = find(a);
        int to = find(b);
        if (from == to) return false;
        for (int item = 0; item < labels.length; item++) {
            if (labels[item] == from) labels[item] = to;
        }
        count--;
        return true;
    }

    boolean together(int a, int b) {
        return find(a) == find(b);
    }

    @Override
    public String toString() {
        return String.join(" ", Arrays.stream(labels).mapToObj(String::valueOf).toList());
    }
}

void main() {
    var computers = new Groups(6);
    computers.union(0, 1);
    computers.union(2, 3);
    IO.println("0 and 3 together: " + computers.together(0, 3));

    IO.println("Joined 1 and 3: " + computers.union(1, 3));
    IO.println("0 and 3 together: " + computers.together(0, 3));
    IO.println("Joined 0 and 2: " + computers.union(0, 2));
    IO.println("Groups: " + computers.count());
    IO.println("Labels: " + computers);
}
