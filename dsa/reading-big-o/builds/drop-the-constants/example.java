int withSetup(int items) {
    return 50 + 3 * items;
}

int everyPair(int items) {
    return items * items;
}

void main() {
    for (int items : new int[] {5, 100, 1000}) {
        IO.println(items + " items: " + withSetup(items) + " steps with a setup, "
                + everyPair(items) + " for every pair");
    }
}
