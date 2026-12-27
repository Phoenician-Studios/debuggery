import java.util.LinkedHashMap;
import java.util.Optional;
import java.util.SequencedMap;

class Solution {
    static class RecentCache<T> {
        private final SequencedMap<String, T> entries = new LinkedHashMap<>(16, 0.75f, true);
        private final int limit;

        RecentCache(int limit) {
            this.limit = limit;
        }

        Optional<T> get(String key) {
            return Optional.ofNullable(entries.get(key));
        }

        void set(String key, T value) {
            entries.put(key, value);
            if (entries.size() > limit) {
                entries.pollFirstEntry();
            }
        }
    }
}
