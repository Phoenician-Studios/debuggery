import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

class Solution {
    static Map<String, Object> mergeSettings(Map<?, ?> defaults, Map<?, ?> changes) {
        var merged = new LinkedHashMap<String, Object>();
        defaults.forEach((key, value) -> merged.put((String) key, deepCopy(value)));
        changes.forEach((key, value) -> merged.put((String) key, merge(merged.get(key), value)));
        return merged;
    }

    private static Object merge(Object current, Object change) {
        return current instanceof Map<?, ?> group && change instanceof Map<?, ?> changes
                ? mergeSettings(group, changes)
                : deepCopy(change);
    }

    private static Object deepCopy(Object value) {
        return switch (value) {
            case Map<?, ?> group -> mergeSettings(group, Map.of());
            case List<?> items -> {
                var copy = new ArrayList<Object>();
                items.forEach(item -> copy.add(deepCopy(item)));
                yield copy;
            }
            case null, default -> value;
        };
    }
}
