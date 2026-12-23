class Groups {
    private final int[] parents;
    private final int[] sizes;
    private int count;

    Groups(int size) {
        parents = new int[size];
        sizes = new int[size];
        Arrays.setAll(parents, item -> item);
        Arrays.fill(sizes, 1);
        count = size;
    }

    int count() {
        return count;
    }

    int find(int item) {
        while (parents[item] != item) {
            parents[item] = parents[parents[item]];
            item = parents[item];
        }
        return item;
    }

    /** Returns false when they were already together. */
    boolean union(int a, int b) {
        int large = find(a);
        int small = find(b);
        if (large == small) return false;
        if (sizes[large] < sizes[small]) {
            int swapped = large;
            large = small;
            small = swapped;
        }
        parents[small] = large;
        sizes[large] += sizes[small];
        count--;
        return true;
    }

    boolean together(int a, int b) {
        return find(a) == find(b);
    }

    int sizeOf(int item) {
        return sizes[find(item)];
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
    IO.println("Size of 3's group: " + computers.sizeOf(3));
}
