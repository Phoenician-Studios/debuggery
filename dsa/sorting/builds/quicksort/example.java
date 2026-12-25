void quicksort(int[] items, int start, int end) {
    if (start >= end) return;
    int pivot = items[ThreadLocalRandom.current().nextInt(start, end + 1)];
    int smallerEnd = start;
    int largerStart = end;
    int i = start;
    while (i <= largerStart) {
        if (items[i] < pivot) swap(items, i++, smallerEnd++);
        else if (items[i] > pivot) swap(items, i, largerStart--);
        else i++;
    }
    quicksort(items, start, smallerEnd - 1);
    quicksort(items, largerStart + 1, end);
}

void swap(int[] items, int a, int b) {
    int moved = items[a];
    items[a] = items[b];
    items[b] = moved;
}

String spaced(int[] items) {
    return String.join(" ", Arrays.stream(items).mapToObj(String::valueOf).toList());
}

void main() {
    int[] scores = {7, 2, 9, 2, 5, 7, 1};
    quicksort(scores, 0, scores.length - 1);
    IO.println("Sorted: " + spaced(scores));
    quicksort(scores, 0, scores.length - 1);
    IO.println("Sorted again: " + spaced(scores));
}
