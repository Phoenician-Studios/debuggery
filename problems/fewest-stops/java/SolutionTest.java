import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.Test;

class SolutionTest {
    private static final List<Solution.Connection> LOOP =
            List.of(
                    connection("Harbor", "Market"),
                    connection("Market", "Museum"),
                    connection("Museum", "Park"),
                    connection("Park", "Airport"),
                    connection("Airport", "Harbor"));

    private static Solution.Connection connection(String a, String b) {
        return new Solution.Connection(a, b);
    }

    @Test
    void findsTheWayAlongALine() {
        var map = List.of(connection("Harbor", "Market"), connection("Market", "Museum"));
        assertEquals(
                List.of("Harbor", "Market", "Museum"),
                Solution.findRoute(map, "Harbor", "Museum"));
    }

    @Test
    void givesAnEmptyListWhenTheStationsAreNotConnected() {
        var map = List.of(connection("Harbor", "Market"), connection("Airport", "Stadium"));
        assertEquals(List.of(), Solution.findRoute(map, "Harbor", "Airport"));
    }

    @Test
    void prefersTheShorterWayAroundEvenWhenItIsListedLast() {
        assertEquals(List.of("Harbor", "Airport"), Solution.findRoute(LOOP, "Harbor", "Airport"));
        assertEquals(
                List.of("Harbor", "Airport", "Park"), Solution.findRoute(LOOP, "Harbor", "Park"));
    }

    @Test
    void trainsAlsoRunInTheOtherDirection() {
        var map = List.of(connection("Harbor", "Market"));
        assertEquals(List.of("Market", "Harbor"), Solution.findRoute(map, "Market", "Harbor"));
    }

    @Test
    void whenYoureAlreadyThereTheRouteIsOneStation() {
        assertEquals(List.of("Park"), Solution.findRoute(LOOP, "Park", "Park"));
    }

    @Test
    void aCircleInTheMapDoesntKeepItSearchingForever() {
        assertEquals(List.of(), Solution.findRoute(LOOP, "Harbor", "Stadium"));
    }
}
