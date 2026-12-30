import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

class Solution {
    static class Announcer {
        private final List<Entry> entries = new CopyOnWriteArrayList<>();

        /** Adds a listener and returns a function that removes it again. */
        Runnable listen(Consumer<String> listener) {
            var entry = new Entry(listener);
            entries.add(entry);
            return () -> entries.remove(entry);
        }

        void announce(String message) {
            for (var entry : entries) {
                entry.listener.accept(message);
            }
        }
    }

    /** Not a record, because two records with the same listener would be equal. */
    private static final class Entry {
        private final Consumer<String> listener;

        Entry(Consumer<String> listener) {
            this.listener = listener;
        }
    }
}
