int deepest = 0;

int total(int[] prices, int from, int depth) {
    deepest = Math.max(deepest, depth);
    if (from == prices.length) return 0;
    return prices[from] + total(prices, from + 1, depth + 1);
}

void main() {
    int[] prices = IntStream.rangeClosed(1, 100).toArray();
    int added = total(prices, 0, 1);
    IO.println("Recursion: total " + added + ", " + deepest + " calls deep");

    int sum = 0;
    for (int price : prices) sum += price;
    IO.println("Loop: total " + sum + ", 1 call deep");
}
