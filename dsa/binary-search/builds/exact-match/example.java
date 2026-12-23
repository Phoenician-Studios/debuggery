String search(int[] items, int wanted) {
    var looked = new StringJoiner(" ");
    int low = 0;
    int high = items.length - 1;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        looked.add(String.valueOf(items[middle]));
        if (items[middle] == wanted) return "looked at " + looked + ", found at " + middle;
        if (items[middle] < wanted) low = middle + 1;
        else high = middle - 1;
    }
    return "looked at " + looked + ", not there";
}

void main() {
    int[] lockers = {3, 8, 15, 21, 34, 42};
    IO.println("34: " + search(lockers, 34));
    IO.println("9: " + search(lockers, 9));
}
