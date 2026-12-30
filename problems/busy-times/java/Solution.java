import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

class Solution {
    record TimeRange(int start, int end) {}

    static List<TimeRange> busyTimes(List<TimeRange> meetings) {
        var byStart = new ArrayList<>(meetings);
        byStart.sort(Comparator.comparingInt(TimeRange::start));

        var blocks = new ArrayList<TimeRange>();
        for (var meeting : byStart) {
            if (blocks.isEmpty() || meeting.start() > blocks.getLast().end()) {
                blocks.add(meeting);
            } else {
                var current = blocks.removeLast();
                int end = Math.max(current.end(), meeting.end());
                blocks.add(new TimeRange(current.start(), end));
            }
        }
        return blocks;
    }
}
