import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTimeout;

import java.time.Duration;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void countsTheVisitsThatFallCloseTogether() {
        assertEquals(3, Solution.busiestStretch(new int[] {10, 20, 30, 200}, 60));
    }

    @Test
    void noVisitsMeansNobodyWasThere() {
        assertEquals(0, Solution.busiestStretch(new int[] {}, 60));
    }

    @Test
    void aStretchCanCrossFromOneHourIntoTheNext() {
        assertEquals(4, Solution.busiestStretch(new int[] {50, 55, 65, 70}, 60));
    }

    @Test
    void aVisitExactlyAtTheFarEdgeIsLeftOut() {
        assertEquals(1, Solution.busiestStretch(new int[] {10, 70}, 60));
        assertEquals(2, Solution.busiestStretch(new int[] {10, 69}, 60));
    }

    @Test
    void visitsCanComeInAnyOrder() {
        assertEquals(3, Solution.busiestStretch(new int[] {100, 20, 9, 110, 95}, 30));
    }

    @Test
    void twoPeopleCanArriveInTheSameMinute() {
        assertEquals(3, Solution.busiestStretch(new int[] {30, 30, 30}, 1));
    }

    @Test
    void theListYouPassInStaysAsItWas() {
        int[] visits = {90, 10, 50};
        Solution.busiestStretch(visits, 60);
        assertArrayEquals(new int[] {90, 10, 50}, visits);
    }

    @Test
    void handles20000VisitsInHalfASecond() {
        int[] visits = IntStream.range(0, 20_000).map(i -> i * 7 % 720).toArray();
        int busiest =
                assertTimeout(Duration.ofMillis(500), () -> Solution.busiestStretch(visits, 60));
        assertEquals(1_672, busiest);
    }
}
