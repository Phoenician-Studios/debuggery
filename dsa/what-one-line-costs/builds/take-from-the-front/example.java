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
    IO.println("Cutting: " + copied + " copied");

    int markerTotal = 0;
    for (int position = 0; position < prices.length; position++) markerTotal += prices[position];
    IO.println("Moving a marker: 0 copied");
    IO.println("Same total: " + (cutTotal == markerTotal));
}
