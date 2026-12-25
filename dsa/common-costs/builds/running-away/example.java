int pairs(int size) {
    int count = 0;
    for (int first = 0; first < size; first++) {
        for (int second = 0; second < size; second++) count++;
    }
    return count;
}

int combinations(int size) {
    if (size == 0) return 1;
    int without = combinations(size - 1);
    int including = combinations(size - 1);
    return without + including;
}

void main() {
    for (int size : new int[] {5, 10, 20}) {
        IO.println(size + " items: " + pairs(size) + " pairs, " + combinations(size) + " combinations");
    }
}
