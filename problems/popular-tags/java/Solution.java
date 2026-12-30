import java.text.Collator;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map.Entry;

class Solution {
    static List<String> popularTags(List<String> tags, int limit) {
        var counts = new HashMap<String, Integer>();
        for (var tag : tags) {
            counts.merge(tag, 1, Integer::sum);
        }

        Comparator<Entry<String, Integer>> mostUsedFirst =
                Entry.comparingByValue(Comparator.reverseOrder());
        var alphabetical = Collator.getInstance(Locale.ROOT);
        return counts.entrySet().stream()
                .sorted(mostUsedFirst.thenComparing(Entry.comparingByKey(alphabetical)))
                .limit(limit)
                .map(Entry::getKey)
                .toList();
    }
}
