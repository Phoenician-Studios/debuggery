import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.OptionalInt;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void returnsNullWhenEveryBracketMatches() {
        assertEquals(OptionalInt.empty(), Solution.findBadBracket("sum(a[1], {b})"));
    }

    @Test
    void pointsAtAClosingBracketOfTheWrongKind() {
        assertEquals(OptionalInt.of(7), Solution.findBadBracket("sum(a[1)"));
    }

    @Test
    void pointsAtABracketThatIsNeverClosed() {
        assertEquals(OptionalInt.of(3), Solution.findBadBracket("max(a, b"));
    }

    @Test
    void textWithoutBracketsIsFineAndSoIsNoText() {
        assertEquals(OptionalInt.empty(), Solution.findBadBracket("a + b"));
        assertEquals(OptionalInt.empty(), Solution.findBadBracket(""));
    }

    @Test
    void aClosingBracketWithNothingOpenIsTheProblem() {
        assertEquals(OptionalInt.of(1), Solution.findBadBracket("a)"));
        assertEquals(OptionalInt.of(3), Solution.findBadBracket("(a))"));
    }

    @Test
    void pairsThatOverlapAreCaughtWhereTheyCross() {
        assertEquals(OptionalInt.of(2), Solution.findBadBracket("([)]"));
    }

    @Test
    void whenSeveralBracketsStayOpenTheEarliestOneIsReported() {
        assertEquals(OptionalInt.of(0), Solution.findBadBracket("({["));
        assertEquals(OptionalInt.of(3), Solution.findBadBracket("(a)[b{c"));
    }
}
