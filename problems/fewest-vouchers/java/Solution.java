import java.util.Arrays;
import java.util.List;
import java.util.OptionalInt;

class Solution {
    static OptionalInt fewestVouchers(List<Integer> values, int amount) {
        // More than any real answer, because every voucher pays at least 1.
        int impossible = amount + 1;
        // fewest[n] is the answer for the amount n.
        int[] fewest = new int[amount + 1];
        Arrays.fill(fewest, impossible);
        fewest[0] = 0;

        for (int part = 1; part <= amount; part++) {
            for (int value : values) {
                if (value <= part) {
                    fewest[part] = Math.min(fewest[part], fewest[part - value] + 1);
                }
            }
        }
        return fewest[amount] == impossible
                ? OptionalInt.empty()
                : OptionalInt.of(fewest[amount]);
    }
}
