import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.OptionalInt;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void usesTheSameVoucherMoreThanOnce() {
        assertEquals(OptionalInt.of(3), Solution.fewestVouchers(List.of(5, 10, 20), 45));
        assertEquals(OptionalInt.of(4), Solution.fewestVouchers(List.of(5), 20));
    }

    @Test
    void returnsAnEmptyOptionalWhenItCantBePaidExactly() {
        assertEquals(OptionalInt.empty(), Solution.fewestVouchers(List.of(5, 10), 12));
    }

    @Test
    void theBiggestVoucherIsNotAlwaysPartOfTheAnswer() {
        assertEquals(OptionalInt.of(2), Solution.fewestVouchers(List.of(1, 30, 40), 60));
        assertEquals(OptionalInt.of(2), Solution.fewestVouchers(List.of(40, 30, 1), 60));
    }

    @Test
    void findsAWayWhenTheBiggestOneLeadsNowhere() {
        assertEquals(OptionalInt.of(3), Solution.fewestVouchers(List.of(2, 5), 6));
    }

    @Test
    void payingNothingTakesNothing() {
        assertEquals(OptionalInt.of(0), Solution.fewestVouchers(List.of(5, 10), 0));
        assertEquals(OptionalInt.of(0), Solution.fewestVouchers(List.of(), 0));
    }

    @Test
    void noVouchersAtAll() {
        assertEquals(OptionalInt.empty(), Solution.fewestVouchers(List.of(), 10));
    }

    @Test
    void isQuickForLargeAmounts() {
        assertEquals(OptionalInt.of(46), Solution.fewestVouchers(List.of(1, 7, 60, 250), 9999));
    }
}
