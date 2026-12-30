import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Supplier;
import org.junit.jupiter.api.Test;

class SolutionTest {
    private final AtomicInteger runs = new AtomicInteger();

    @Test
    void runsTheSetupOnTheFirstCallOnly() {
        Supplier<String> connect =
                Solution.once(
                        () -> {
                            runs.incrementAndGet();
                            return "connection";
                        });

        assertEquals("connection", connect.get());
        assertEquals("connection", connect.get());
        assertEquals(1, runs.get());
    }

    @Test
    void nothingRunsUntilTheFirstCall() {
        Solution.once(runs::incrementAndGet);
        assertEquals(0, runs.get());
    }

    @Test
    void setupThatReturnsNullStillRunsOnlyOnce() {
        Supplier<String> start =
                Solution.once(
                        () -> {
                            runs.incrementAndGet();
                            return null;
                        });

        assertNull(start.get());
        assertNull(start.get());
        assertEquals(1, runs.get());
    }

    @Test
    void setupThatFailedIsTriedAgainOnTheNextCall() {
        Supplier<String> connect =
                Solution.once(
                        () -> {
                            if (runs.incrementAndGet() == 1) {
                                throw new IllegalStateException("Database is starting");
                            }
                            return "connection";
                        });

        assertThrows(IllegalStateException.class, connect::get);
        assertEquals("connection", connect.get());
        assertEquals("connection", connect.get());
        assertEquals(2, runs.get());
    }

    @Test
    void twoWrappedFunctionsKeepSeparateResults() {
        Supplier<String> first = Solution.once(() -> "first");
        Supplier<String> second = Solution.once(() -> "second");
        assertEquals("first", first.get());
        assertEquals("second", second.get());
    }
}
