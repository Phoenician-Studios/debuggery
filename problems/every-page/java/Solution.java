import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;

class Solution {
    record Page<T>(List<T> items, Integer nextCursor) {}

    static <T> List<T> fetchAll(Function<Integer, Page<T>> fetchPage, int maxPages) {
        var items = new ArrayList<T>();
        Integer cursor = null;

        for (int pages = 0; pages < maxPages; pages++) {
            var page = fetchPage.apply(cursor);
            items.addAll(page.items());
            if (page.nextCursor() == null) {
                return items;
            }
            cursor = page.nextCursor();
        }
        throw new IllegalStateException(
                "There were still more results after " + maxPages + " pages");
    }
}
