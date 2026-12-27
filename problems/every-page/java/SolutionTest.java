import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Function;
import org.junit.jupiter.api.Test;

class SolutionTest {
    /** Answers with the page at the cursor, and with the first one when there's none. */
    private static <T> Function<Integer, Solution.Page<T>> api(List<Solution.Page<T>> pages) {
        return cursor -> pages.get(cursor == null ? 0 : cursor);
    }

    @Test
    void joinsTheItemsFromEveryPageInOrder() {
        var fetchPage =
                api(
                        List.of(
                                new Solution.Page<>(List.of("a", "b"), 1),
                                new Solution.Page<>(List.of("c", "d"), 2),
                                new Solution.Page<>(List.of("e"), null)));
        assertEquals(List.of("a", "b", "c", "d", "e"), Solution.fetchAll(fetchPage, 10));
    }

    @Test
    void onePageIsFetchedOnce() {
        var cursors = new ArrayList<Integer>();
        var items =
                Solution.fetchAll(
                        cursor -> {
                            cursors.add(cursor);
                            return new Solution.Page<>(List.of(1, 2), null);
                        },
                        10);
        assertEquals(List.of(1, 2), items);
        assertEquals(Collections.singletonList(null), cursors);
    }

    @Test
    void anEmptyPageInTheMiddleIsNotTheEnd() {
        var fetchPage =
                api(
                        List.of(
                                new Solution.Page<>(List.of("a"), 1),
                                new Solution.Page<>(List.of(), 2),
                                new Solution.Page<>(List.of("b"), null)));
        assertEquals(List.of("a", "b"), Solution.fetchAll(fetchPage, 10));
    }

    @Test
    void aCursorOf0IsARealCursor() {
        var items =
                Solution.fetchAll(
                        cursor ->
                                cursor == null
                                        ? new Solution.Page<>(List.of("newest"), 0)
                                        : new Solution.Page<>(List.of("oldest"), null),
                        10);
        assertEquals(List.of("newest", "oldest"), items);
    }

    @Test
    void exactlyMaxPagesPagesIsAllowed() {
        var fetchPage =
                api(
                        List.of(
                                new Solution.Page<>(List.of("a"), 1),
                                new Solution.Page<>(List.of("b"), null)));
        assertEquals(List.of("a", "b"), Solution.fetchAll(fetchPage, 2));
    }

    @Test
    void anApiThatNeverEndsIsStoppedAtThePageLimit() {
        var calls = new AtomicInteger();
        // Far past the limit, it lets the loop end so the test can report what happened.
        Function<Integer, Solution.Page<Integer>> endless =
                _ ->
                        new Solution.Page<>(
                                List.of(calls.incrementAndGet()), calls.get() < 50 ? 7 : null);
        assertThrows(IllegalStateException.class, () -> Solution.fetchAll(endless, 5));
        assertEquals(5, calls.get());
    }
}
