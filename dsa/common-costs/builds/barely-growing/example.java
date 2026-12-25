int halvings(int size) {
    int count = 0;
    for (int left = size; left > 1; left /= 2) count++;
    return count;
}

void main() {
    for (int size : new int[] {1000, 2000, 1_000_000}) {
        IO.println(size + " items: 1 step for O(1), " + halvings(size) + " for O(log n)");
    }
}
