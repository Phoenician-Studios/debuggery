import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    record Connection(String a, String b) {}

    /** The route is empty if the two stations aren't connected. */
    static List<String> findRoute(List<Connection> connections, String from, String to) {
        var neighbors = neighborsOf(connections);
        var cameFrom = new HashMap<String, String>();
        cameFrom.put(from, null);
        var queue = new ArrayDeque<String>();
        queue.add(from);

        while (!queue.isEmpty()) {
            var station = queue.remove();
            if (station.equals(to)) {
                return routeTo(station, cameFrom);
            }
            for (var next : neighbors.getOrDefault(station, List.of())) {
                if (!cameFrom.containsKey(next)) {
                    cameFrom.put(next, station);
                    queue.add(next);
                }
            }
        }
        return List.of();
    }

    private static Map<String, List<String>> neighborsOf(List<Connection> connections) {
        var neighbors = new HashMap<String, List<String>>();
        for (var connection : connections) {
            var a = connection.a();
            var b = connection.b();
            neighbors.computeIfAbsent(a, station -> new ArrayList<>()).add(b);
            neighbors.computeIfAbsent(b, station -> new ArrayList<>()).add(a);
        }
        return neighbors;
    }

    private static List<String> routeTo(String end, Map<String, String> cameFrom) {
        var route = new ArrayList<String>();
        for (var station = end; station != null; station = cameFrom.get(station)) {
            route.add(station);
        }
        return route.reversed();
    }
}
