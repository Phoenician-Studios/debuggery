import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class SolutionTest {
    private static Solution.Task task(String name, String... after) {
        return new Solution.Task(name, List.of(after));
    }

    /** Checks that every task is there once, after everything it waits for. */
    private static void assertWorks(List<Solution.Task> tasks) {
        var order = Solution.planOrder(tasks);
        var names = tasks.stream().map(Solution.Task::name);
        assertEquals(names.sorted().toList(), order.stream().sorted().toList());
        for (var task : tasks) {
            for (var earlier : task.after()) {
                assertTrue(
                        order.indexOf(earlier) < order.indexOf(task.name()),
                        () -> earlier + " comes before " + task.name());
            }
        }
    }

    @Test
    void putsEachTaskAfterTheOneItWaitsFor() {
        var tasks =
                List.of(
                        task("load van", "pack boxes"),
                        task("pack boxes", "buy tape"),
                        task("buy tape"));
        assertEquals(List.of("buy tape", "pack boxes", "load van"), Solution.planOrder(tasks));
    }

    @Test
    void throwsIfTwoTasksWaitForEachOther() {
        var tasks = List.of(task("clean", "paint"), task("paint", "clean"));
        assertThrows(IllegalArgumentException.class, () -> Solution.planOrder(tasks));
    }

    @Test
    void noTasksGivesAnEmptyPlan() {
        assertEquals(List.of(), Solution.planOrder(List.of()));
    }

    @Test
    void twoTasksCanWaitForTheSameOne() {
        assertWorks(
                List.of(
                        task("hand over keys", "clean", "load van"),
                        task("clean", "pack boxes"),
                        task("load van", "pack boxes"),
                        task("pack boxes")));
    }

    @Test
    void aTaskThatWaitsForOneThingCanStillComeLast() {
        assertWorks(
                List.of(
                        task("drive", "load van"),
                        task("load van", "pack boxes", "rent van"),
                        task("pack boxes"),
                        task("rent van")));
    }

    @Test
    void findsACircleThatStartsFurtherAlong() {
        var tasks =
                List.of(
                        task("drive", "clean"),
                        task("clean", "paint"),
                        task("paint", "move sofa"),
                        task("move sofa", "clean"));
        assertThrows(IllegalArgumentException.class, () -> Solution.planOrder(tasks));
    }

    @Test
    void namesATaskThatIsWaitedForAndNotOnTheList() {
        var tasks = List.of(task("load van", "rent van"));
        var error =
                assertThrows(IllegalArgumentException.class, () -> Solution.planOrder(tasks));
        assertTrue(error.getMessage().contains("rent van"));
    }

    @Test
    void handlesAChainOf1000Tasks() {
        var tasks =
                IntStream.range(0, 1_000)
                        .mapToObj(
                                i ->
                                        i < 999
                                                ? task("task " + i, "task " + (i + 1))
                                                : task("task " + i))
                        .toList();
        var names = tasks.stream().map(Solution.Task::name).toList();
        assertEquals(names.reversed(), Solution.planOrder(tasks));
    }
}
