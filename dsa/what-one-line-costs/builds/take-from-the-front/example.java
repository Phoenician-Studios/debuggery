void main() {
    int[] prices = IntStream.rangeClosed(1, 100).toArray();

    int copied = 0;
    int cutTotal = 0;
    int[] rest = prices;
    while (rest.length > 0) {
        cutTotal += rest[0];
        rest = Arrays.copyOfRange(rest, 1, rest.length);
        copied += rest.length;
    }
    IO.println("Cutting: " + copied + " prices copied");

    int total = 0;
    for (int position = 0; position < prices.length; position++) total += prices[position];
    IO.println("Moving a position: 0 prices copied");
    IO.println("Same total: " + (cutTotal == total));
}
