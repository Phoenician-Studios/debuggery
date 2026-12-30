import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.AbstractList;
import java.util.List;
import java.util.OptionalInt;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class SolutionTest {
    private static final List<Integer> DEPARTURES = List.of(15, 30, 45, 60);

    @Test
    void findsTheFirstOneAfterAMomentInBetween() {
        assertEquals(OptionalInt.of(45), Solution.nextDeparture(DEPARTURES, 31));
        assertEquals(OptionalInt.of(15), Solution.nextDeparture(DEPARTURES, 0));
    }

    @Test
    void returnsAnEmptyOptionalWhenNoDepartureIsLeft() {
        assertEquals(OptionalInt.empty(), Solution.nextDeparture(DEPARTURES, 61));
    }

    @Test
    void aDepartureAtThatVeryMinuteCounts() {
        assertEquals(OptionalInt.of(30), Solution.nextDeparture(DEPARTURES, 30));
        assertEquals(OptionalInt.of(60), Solution.nextDeparture(DEPARTURES, 60));
        assertEquals(OptionalInt.of(20), Solution.nextDeparture(List.of(20, 20, 20, 50), 20));
    }

    @Test
    void worksForAnEmptyListAndAListOfOne() {
        assertEquals(OptionalInt.empty(), Solution.nextDeparture(List.of(), 5));
        assertEquals(OptionalInt.of(10), Solution.nextDeparture(List.of(10), 5));
        assertEquals(OptionalInt.of(10), Solution.nextDeparture(List.of(10), 10));
        assertEquals(OptionalInt.empty(), Solution.nextDeparture(List.of(10), 11));
    }

    @Test
    void findsEveryDepartureWhereverItIsInTheList() {
        var departures = IntStream.range(0, 33).mapToObj(i -> i * 10).toList();
        for (int departure : departures) {
            var expected = OptionalInt.of(departure);
            assertEquals(expected, Solution.nextDeparture(departures, departure));
            assertEquals(expected, Solution.nextDeparture(departures, departure - 1));
        }
    }

    @Test
    void looksAtOnlyAFewDepartures() {
        var looks = new AtomicInteger();
        var departures =
                new AbstractList<Integer>() {
                    @Override
                    public Integer get(int index) {
                        looks.incrementAndGet();
                        return index;
                    }

                    @Override
                    public int size() {
                        return 1000;
                    }
                };
        assertEquals(OptionalInt.of(700), Solution.nextDeparture(departures, 700));
        assertTrue(looks.get() <= 30, () -> "looked at " + looks + " departures");
    }
}
