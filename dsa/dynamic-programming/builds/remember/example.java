class Stamps {
    private static final double IMPOSSIBLE = Double.POSITIVE_INFINITY;
    private final int[] values;
    private final Map<Integer, Double> known = new HashMap<>(Map.of(0, 0.0));

    Stamps(int... values) {
        this.values = values;
    }

    String describe(int postage) {
        double count = fewest(postage);
        return count == IMPOSSIBLE ? "not possible" : (int) count + " stamps";
    }

    private double fewest(int amount) {
        var answer = known.get(amount);
        if (answer != null) return answer;
        double best = IMPOSSIBLE;
        for (int value : values) {
            if (value <= amount) best = Math.min(best, fewest(amount - value) + 1);
        }
        known.put(amount, best);
        return best;
    }
}

void main() {
    IO.println("8 from 1, 4 and 5: " + new Stamps(1, 4, 5).describe(8));
    IO.println("100 from 1, 4 and 5: " + new Stamps(1, 4, 5).describe(100));
    IO.println("7 from 4 and 6: " + new Stamps(4, 6).describe(7));
}
