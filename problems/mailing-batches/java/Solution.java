import java.util.ArrayList;
import java.util.List;

class Solution {
    static <T> List<List<T>> toBatches(List<T> items, int size) {
        if (size < 1) {
            throw new IllegalArgumentException("Batch size must be a positive integer, got " + size);
        }
        var batches = new ArrayList<List<T>>();
        for (int start = 0; start < items.size(); start += size) {
            int end = Math.min(start + size, items.size());
            batches.add(new ArrayList<>(items.subList(start, end)));
        }
        return batches;
    }
}
