int looksToGreet(int guests) {
    int looks = 0;
    for (int guest = 0; guest < guests; guest++) looks++;
    return looks;
}

int pairsToIntroduce(int guests) {
    int pairs = 0;
    for (int first = 0; first < guests; first++) {
        for (int second = first + 1; second < guests; second++) pairs++;
    }
    return pairs;
}

void main() {
    for (int guests : new int[] {10, 20, 40}) {
        IO.println(guests + " guests: " + looksToGreet(guests) + " looks, "
                + pairsToIntroduce(guests) + " pairs");
    }
}
