import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void countsTwoPuddlesOfDifferentShapes() {
        assertEquals(2, Solution.countPuddles(List.of("~~..", "~..~", "...~")));
    }

    @Test
    void aDryFloorHasNone() {
        assertEquals(0, Solution.countPuddles(List.of("...", "...")));
    }

    @Test
    void touchingAtACornerIsntEnough() {
        assertEquals(2, Solution.countPuddles(List.of("~.", ".~")));
    }

    @Test
    void aPuddleCanBendBackOnItself() {
        assertEquals(1, Solution.countPuddles(List.of("~.~", "~.~", "~~~")));
        assertEquals(1, Solution.countPuddles(List.of("~~~", "..~", "~~~", "~..", "~~~")));
    }

    @Test
    void theEndOfARowDoesntTouchTheStartOfTheNext() {
        assertEquals(2, Solution.countPuddles(List.of("..~", "~..")));
    }

    @Test
    void anEmptyPlanHasNone() {
        assertEquals(0, Solution.countPuddles(List.of()));
        assertEquals(0, Solution.countPuddles(List.of("", "")));
    }

    @Test
    void copesWithAWholeFloorUnderWater() {
        assertEquals(1, Solution.countPuddles(Collections.nCopies(250, "~".repeat(400))));
    }
}
