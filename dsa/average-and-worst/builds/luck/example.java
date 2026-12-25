int stepsToFind(int wanted, int[] lockers) {
    int steps = 0;
    for (int locker : lockers) {
        steps++;
        if (locker == wanted) break;
    }
    return steps;
}

void main() {
    int[] lockers = IntStream.range(0, 100).toArray();
    var all = Arrays.stream(lockers)
            .map(wanted -> stepsToFind(wanted, lockers))
            .summaryStatistics();
    IO.println("Best case: " + all.getMin());
    IO.println("Worst case: " + all.getMax());
    IO.println("Average case: " + all.getAverage());
}
