int[] countEach(int[] ratings, int highest) {
    var counts = new int[highest];
    for (int rating : ratings) counts[rating - 1]++;
    return counts;
}

int[] countingSort(int[] ratings, int highest) {
    var counts = countEach(ratings, highest);
    var sorted = new int[ratings.length];
    int position = 0;
    for (int index = 0; index < highest; index++) {
        Arrays.fill(sorted, position, position + counts[index], index + 1);
        position += counts[index];
    }
    return sorted;
}

String spaced(int[] items) {
    return String.join(" ", Arrays.stream(items).mapToObj(String::valueOf).toList());
}

void main() {
    int[] ratings = {4, 5, 3, 5, 1, 4, 5};
    IO.println("Counts: " + spaced(countEach(ratings, 5)));
    IO.println("Sorted: " + spaced(countingSort(ratings, 5)));
}
