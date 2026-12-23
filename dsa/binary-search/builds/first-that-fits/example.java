/** The first number from low up to high that fits, or high when none of the others do. */
int firstThatFits(int low, int high, IntPredicate fits) {
    while (low < high) {
        int middle = low + (high - low) / 2;
        if (fits.test(middle)) high = middle;
        else low = middle + 1;
    }
    return low;
}

/** Boxes are loaded in order, and a new trip starts when the next one doesn't fit. */
int tripsNeeded(int[] boxes, int vanSize) {
    int trips = 1;
    int load = 0;
    for (int box : boxes) {
        if (load + box > vanSize) {
            trips++;
            load = 0;
        }
        load += box;
    }
    return trips;
}

void main() {
    int[] ages = {3, 8, 8, 8, 21};
    int start = firstThatFits(0, ages.length, i -> ages[i] >= 8);
    int end = firstThatFits(0, ages.length, i -> ages[i] > 8);
    IO.println("First 8 at " + start + ", and there are " + (end - start));
    IO.println("A 50 would go at " + firstThatFits(0, ages.length, i -> ages[i] >= 50));

    int[] boxes = {4, 2, 7, 5, 3};
    int largest = Arrays.stream(boxes).max().orElseThrow();
    int total = Arrays.stream(boxes).sum();
    int vanSize = firstThatFits(largest, total, size -> tripsNeeded(boxes, size) <= 3);
    IO.println("Smallest van for 3 trips: " + vanSize);
}
