import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class SolutionTest {
    private static Solution.TimeRange range(int start, int end) {
        return new Solution.TimeRange(start, end);
    }

    @Test
    void joinsMeetingsThatOverlapAndKeepsTheOthersApart() {
        var meetings = List.of(range(540, 615), range(600, 660), range(780, 810));
        assertEquals(List.of(range(540, 660), range(780, 810)), Solution.busyTimes(meetings));
    }

    @Test
    void putsTheBlocksInOrder() {
        var meetings = List.of(range(780, 810), range(540, 600));
        assertEquals(List.of(range(540, 600), range(780, 810)), Solution.busyTimes(meetings));
    }

    @Test
    void anEmptyCalendarHasNoBusyTimes() {
        assertEquals(List.of(), Solution.busyTimes(List.of()));
    }

    @Test
    void meetingsThatTouchBecomeOneBlock() {
        var meetings = List.of(range(540, 600), range(600, 660));
        assertEquals(List.of(range(540, 660)), Solution.busyTimes(meetings));
    }

    @Test
    void aShortMeetingInsideALongOneDoesntShortenTheBlock() {
        var meetings = List.of(range(540, 720), range(560, 590), range(700, 730));
        assertEquals(List.of(range(540, 730)), Solution.busyTimes(meetings));
    }

    @Test
    void earlyAndLateTimesSortAsNumbers() {
        var meetings = List.of(range(1000, 1030), range(60, 90));
        assertEquals(List.of(range(60, 90), range(1000, 1030)), Solution.busyTimes(meetings));
    }

    @Test
    void theMeetingsPassedInAreLeftAsTheyWere() {
        var meetings = new ArrayList<>(List.of(range(600, 660), range(540, 615)));
        Solution.busyTimes(meetings);
        assertEquals(List.of(range(600, 660), range(540, 615)), meetings);
    }
}
