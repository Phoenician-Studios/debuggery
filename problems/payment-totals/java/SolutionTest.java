import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void addsUpChargesAndRefundsSeparately() {
        var totals =
                Solution.totalPayments(
                        List.of(
                                new Solution.Charge("ch_1", 4000),
                                new Solution.Charge("ch_2", 2500),
                                new Solution.Refund("ch_1", 4000)));
        assertEquals(new Solution.PaymentTotals(6500, 4000, 0), totals);
    }

    @Test
    void aDayWithoutEventsAddsUpToZero() {
        assertEquals(new Solution.PaymentTotals(0, 0, 0), Solution.totalPayments(List.of()));
    }

    @Test
    void aRefundForPartOfAChargeCountsOnlyThatPart() {
        var totals =
                Solution.totalPayments(
                        List.of(
                                new Solution.Charge("ch_1", 4000),
                                new Solution.Refund("ch_1", 1500)));
        assertEquals(new Solution.PaymentTotals(4000, 1500, 0), totals);
    }

    @Test
    void failedChargesAreCountedAndTheirAmountsAreLeftOut() {
        var totals =
                Solution.totalPayments(
                        List.of(
                                new Solution.Failure("ch_1", 9900, "card declined"),
                                new Solution.Failure("ch_2", 100, "card expired")));
        assertEquals(new Solution.PaymentTotals(0, 0, 2), totals);
    }
}
