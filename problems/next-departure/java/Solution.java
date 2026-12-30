import java.util.List;
import java.util.OptionalInt;

class Solution {
    static OptionalInt nextDeparture(List<Integer> departures, int minute) {
        int low = 0;
        int high = departures.size();
        while (low < high) {
            int middle = low + (high - low) / 2;
            if (departures.get(middle) < minute) {
                low = middle + 1;
            } else {
                high = middle;
            }
        }
        return low < departures.size()
                ? OptionalInt.of(departures.get(low))
                : OptionalInt.empty();
    }
}
