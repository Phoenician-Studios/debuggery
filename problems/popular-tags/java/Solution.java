import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map.Entry;

class Solution {
    private static final Comparator<String> ALPHABETICAL =
            String.CASE_INSENSITIVE_ORDER.thenComparing(Comparator.naturalOrder());

    static List<String> popularTags(List<String> tags, int limit) {
        var counts = new HashMap<String, Integer>();
        for (var tag : tags) {
            counts.merge(tag, 1, Integer::sum);
        }

        Comparator<Entry<String, Integer>> mostUsedFirst =
                Entry.comparingByValue(Comparator.reverseOrder());
        return counts.entrySet().stream()
                .sorted(mostUsedFirst.thenComparing(Entry.comparingByKey(ALPHABETICAL)))
                .limit(limit)
                .map(Entry::getKey)
                .toList();
    }
}
