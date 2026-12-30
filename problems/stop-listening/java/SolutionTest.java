import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;

class SolutionTest {
    private final List<String> heard = new ArrayList<>();
    private final Solution.Announcer station = new Solution.Announcer();
    private Runnable stop;

    @Test
    void everyoneListeningHearsAnAnnouncementInOrder() {
        station.listen(message -> heard.add("banner: " + message));
        station.listen(message -> heard.add("log: " + message));
        station.announce("Platform 4");
        assertEquals(List.of("banner: Platform 4", "log: Platform 4"), heard);
    }

    @Test
    void afterStoppingAListenerHearsNothingMore() {
        stop = station.listen(heard::add);
        station.announce("Platform 4");
        stop.run();
        station.announce("Platform 5");
        assertEquals(List.of("Platform 4"), heard);
    }

    @Test
    void anAnnouncementWithNobodyListeningIsFine() {
        station.announce("Hello?");
    }

    @Test
    void aListenerThatStopsItselfDoesntMakeTheNextOneMissOut() {
        stop =
                station.listen(
                        _ -> {
                            heard.add("once");
                            stop.run();
                        });
        station.listen(_ -> heard.add("always"));
        station.announce("First");
        station.announce("Second");
        assertEquals(List.of("once", "always", "always"), heard);
    }

    @Test
    void aListenerRemovedDuringAnAnnouncementStillHearsThatOne() {
        station.listen(_ -> stop.run());
        stop = station.listen(heard::add);
        station.announce("First");
        station.announce("Second");
        assertEquals(List.of("First"), heard);
    }

    @Test
    void stoppingTwiceOnlyRemovesOneListener() {
        stop = station.listen(_ -> heard.add("banner"));
        station.listen(_ -> heard.add("log"));
        stop.run();
        stop.run();
        station.announce("Platform 4");
        assertEquals(List.of("log"), heard);
    }

    @Test
    void theSameFunctionAddedTwiceIsTwoListeners() {
        var count = new AtomicInteger();
        Consumer<String> listener = _ -> count.incrementAndGet();
        stop = station.listen(listener);
        station.listen(listener);
        station.announce("Platform 4");
        assertEquals(2, count.get());
        stop.run();
        station.announce("Platform 5");
        assertEquals(3, count.get());
    }

    @Test
    void aListenerAddedDuringAnAnnouncementWaitsForTheNextOne() {
        stop =
                station.listen(
                        _ -> {
                            stop.run();
                            station.listen(heard::add);
                        });
        station.announce("First");
        assertEquals(List.of(), heard);
        station.announce("Second");
        assertEquals(List.of("Second"), heard);
    }

    @Test
    void stationsDontShareTheirListeners() {
        station.listen(heard::add);
        new Solution.Announcer().announce("Platform 4");
        assertEquals(List.of(), heard);
    }
}
