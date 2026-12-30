import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void putsWhatIsLeftOverInASmallerLastBatch() {
        var recipients = List.of("ana", "bo", "cy", "dee", "eli");
        assertEquals(
                List.of(List.of("ana", "bo"), List.of("cy", "dee"), List.of("eli")),
                Solution.toBatches(recipients, 2));
    }

    @Test
    void makesFullBatchesWhenTheListDividesEvenly() {
        assertEquals(
                List.of(List.of(1, 2), List.of(3, 4)),
                Solution.toBatches(List.of(1, 2, 3, 4), 2));
    }

    @Test
    void anEmptyListGivesNoBatches() {
        assertEquals(List.of(), Solution.toBatches(List.of(), 3));
    }

    @Test
    void aSizeLargerThanTheListGivesOneBatch() {
        assertEquals(List.of(List.of("ana")), Solution.toBatches(List.of("ana"), 10));
    }

    @Test
    void theListPassedInIsLeftAsItWas() {
        var recipients = new ArrayList<>(List.of("ana", "bo", "cy"));
        var batches = Solution.toBatches(recipients, 2);
        assertEquals(List.of("ana", "bo", "cy"), recipients);

        recipients.set(0, "dee");
        assertEquals(List.of("ana", "bo"), batches.getFirst());
    }

    @Test
    void aSizeOfZeroOrLessThrowsAnException() {
        var numbers = List.of(1, 2);
        assertThrows(IllegalArgumentException.class, () -> Solution.toBatches(numbers, 0));
        assertThrows(IllegalArgumentException.class, () -> Solution.toBatches(numbers, -1));
    }
}
