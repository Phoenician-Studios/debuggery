import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTimeout;

import java.time.Duration;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void countsTheWholeListWhenNothingRepeats() {
        assertEquals(3, Solution.longestWithoutRepeat(List.of("Drift", "Ember", "Coast")));
    }

    @Test
    void aSongPlayedTwiceInARowEndsTheStretch() {
        assertEquals(1, Solution.longestWithoutRepeat(List.of("Drift", "Drift", "Drift")));
    }

    @Test
    void noSongsGivesZero() {
        assertEquals(0, Solution.longestWithoutRepeat(List.of()));
    }

    @Test
    void afterARepeatTheStretchKeepsTheSongsThatCameAfterTheFirstCopy() {
        assertEquals(4, Solution.longestWithoutRepeat(List.of("A", "B", "C", "B", "D", "E")));
    }

    @Test
    void aCopyFromBeforeTheStretchNoLongerMatters() {
        assertEquals(2, Solution.longestWithoutRepeat(List.of("A", "B", "B", "A")));
    }

    @Test
    void theLongestStretchCanBeInTheMiddle() {
        assertEquals(4, Solution.longestWithoutRepeat(List.of("A", "A", "B", "C", "D", "D", "A")));
    }

    @Test
    void handles10000SongsInHalfASecond() {
        var songs = IntStream.range(0, 10_000).mapToObj(i -> "Song " + i % 5_000).toList();
        int longest = assertTimeout(Duration.ofMillis(500), () -> Solution.longestWithoutRepeat(songs));
        assertEquals(5_000, longest);
    }
}
