import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    static class History<S> {
        private final Deque<S> past = new ArrayDeque<>();
        private final Deque<S> future = new ArrayDeque<>();
        private final int limit;
        private S current;

        History(S first, int limit) {
            this.current = first;
            this.limit = limit;
        }

        S current() {
            return current;
        }

        /** Adds a new state after the current one. */
        void change(S state) {
            past.addLast(current);
            if (past.size() > limit) {
                past.removeFirst();
            }
            current = state;
            future.clear();
        }

        /** Goes one step back, if there is one. */
        void undo() {
            if (past.isEmpty()) {
                return;
            }
            future.addLast(current);
            current = past.removeLast();
        }

        /** Goes one step forward again, if there is one. */
        void redo() {
            if (future.isEmpty()) {
                return;
            }
            past.addLast(current);
            current = future.removeLast();
        }
    }
}
