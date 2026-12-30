import java.util.Arrays;

class Solution {
    static int busiestStretch(int[] visits, int minutes) {
        int[] sorted = visits.clone();
        Arrays.sort(sorted);

        int start = 0;
        int busiest = 0;
        for (int end = 0; end < sorted.length; end++) {
            while (sorted[end] - sorted[start] >= minutes) {
                start++;
            }
            busiest = Math.max(busiest, end - start + 1);
        }
        return busiest;
    }
}
