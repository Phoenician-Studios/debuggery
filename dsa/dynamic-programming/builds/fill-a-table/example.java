record Table(int[] fewest, int[] lastStamp) {}

/** Larger than any real count, and small enough to add one to. */
final int impossible = Integer.MAX_VALUE - 1;

Table fillTable(int[] stamps, int postage) {
    var fewest = new int[postage + 1];
    var lastStamp = new int[postage + 1];
    for (int amount = 1; amount <= postage; amount++) {
        fewest[amount] = impossible;
        for (int stamp : stamps) {
            if (stamp <= amount && fewest[amount - stamp] + 1 < fewest[amount]) {
                fewest[amount] = fewest[amount - stamp] + 1;
                lastStamp[amount] = stamp;
            }
        }
    }
    return new Table(fewest, lastStamp);
}

String stampsFor(int[] stamps, int postage) {
    var table = fillTable(stamps, postage);
    if (table.fewest()[postage] == impossible) return "not possible";
    var used = new StringJoiner(" ");
    for (int left = postage; left > 0; left -= table.lastStamp()[left]) {
        used.add(String.valueOf(table.lastStamp()[left]));
    }
    return used.toString();
}

void main() {
    int[] stamps = {1, 4, 5};
    var fewest = Arrays.stream(fillTable(stamps, 8).fewest()).mapToObj(String::valueOf).toList();
    IO.println("Fewest for 0 to 8: " + String.join(" ", fewest));
    IO.println("8: " + stampsFor(stamps, 8));
    IO.println("7 from 4 and 6: " + stampsFor(new int[] {4, 6}, 7));
}
