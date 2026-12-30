import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void keepsTheFirstContactForEachEmail() {
        var ana = new Solution.Contact("Ana", "ana@example.com");
        var bo = new Solution.Contact("Bo", "bo@example.com");
        var anaAgain = new Solution.Contact("Ana M.", "ana@example.com");

        assertEquals(List.of(ana, bo), Solution.withoutDuplicates(List.of(ana, bo, anaAgain)));
    }

    @Test
    void ignoresCapitalLetters() {
        var contacts =
                List.of(
                        new Solution.Contact("Cy", "cy@example.com"),
                        new Solution.Contact("Cy", "CY@example.com"));
        assertEquals(1, Solution.withoutDuplicates(contacts).size());
    }

    @Test
    void noContactsGivesAnEmptyList() {
        assertEquals(List.of(), Solution.withoutDuplicates(List.of()));
    }

    @Test
    void ignoresSpacesAroundTheEmail() {
        var contacts =
                List.of(
                        new Solution.Contact("Dee", "dee@example.com"),
                        new Solution.Contact("Dee", " dee@example.com "));
        assertEquals(1, Solution.withoutDuplicates(contacts).size());
    }

    @Test
    void returnsEachContactExactlyAsItWasEntered() {
        var contacts = List.of(new Solution.Contact("Eli", " Eli@Example.com"));
        assertEquals(contacts, Solution.withoutDuplicates(contacts));
    }

    @Test
    void peopleWhoShareANameButNotAnEmailAreBothKept() {
        var contacts =
                List.of(
                        new Solution.Contact("Sam", "sam@example.com"),
                        new Solution.Contact("Sam", "sam@example.org"));
        assertEquals(contacts, Solution.withoutDuplicates(contacts));
    }
}
