int sortingSteps(int size) {
    if (size == 1) return 0;
    return size + 2 * sortingSteps(size / 2);
}

void main() {
    for (int size : new int[] {8, 64, 1024}) {
        IO.println(size + ": " + size + " or " + sortingSteps(size) + " steps");
    }
}
