int greetings(int guests) {
    int count = 0;
    for (int guest = 0; guest < guests; guest++) count++;
    return count;
}

int introductions(int guests) {
    int count = 0;
    for (int first = 0; first < guests; first++) {
        for (int second = first + 1; second < guests; second++) count++;
    }
    return count;
}

void main() {
    for (int guests : new int[] {10, 20, 40}) {
        IO.println(guests + " guests: " + greetings(guests) + " greetings, "
                + introductions(guests) + " introductions");
    }
}
