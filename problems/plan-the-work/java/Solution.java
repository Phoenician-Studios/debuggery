import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    /** The names in `after` are the tasks that have to be finished before this one can start. */
    record Task(String name, List<String> after) {}

    static List<String> planOrder(List<Task> tasks) {
        var planner = new Planner();
        for (var task : tasks) {
            planner.byName.put(task.name(), task);
        }
        for (var task : tasks) {
            planner.place(task.name());
        }
        return planner.order;
    }

    private enum Stage {
        PLACING,
        PLACED
    }

    private static class Planner {
        private final Map<String, Task> byName = new HashMap<>();
        private final Map<String, Stage> stages = new HashMap<>();
        private final List<String> order = new ArrayList<>();

        void place(String name) {
            var stage = stages.get(name);
            if (stage == Stage.PLACED) {
                return;
            }
            if (stage == Stage.PLACING) {
                throw new IllegalArgumentException(name + " ends up waiting for itself");
            }
            var task = byName.get(name);
            if (task == null) {
                throw new IllegalArgumentException("Nothing on the list is called " + name);
            }

            stages.put(name, Stage.PLACING);
            task.after().forEach(this::place);
            stages.put(name, Stage.PLACED);
            order.add(name);
        }
    }
}
