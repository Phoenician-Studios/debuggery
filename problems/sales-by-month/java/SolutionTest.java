import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

class SolutionTest {
    private static Solution.Sale sale(String product, String month, long cents) {
        return new Solution.Sale(product, month, cents);
    }

    private static Solution.Row row(String product, Long... amounts) {
        return new Solution.Row(product, List.of(amounts));
    }

    @Test
    void putsEachAmountInTheColumnOfItsMonth() {
        var table =
                Solution.salesTable(
                        List.of(
                                sale("Lamp", "2027-01", 4000),
                                sale("Lamp", "2027-02", 5000),
                                sale("Rug", "2027-02", 9000)));
        assertEquals(List.of("2027-01", "2027-02"), table.months());
        assertEquals(List.of(row("Lamp", 4000L, 5000L), row("Rug", 0L, 9000L)), table.rows());
    }

    @Test
    void addsUpSeveralSalesInTheSameMonth() {
        var sale = sale("Lamp", "2027-01", 4000);
        var table = Solution.salesTable(List.of(sale, sale, sale));
        assertEquals(List.of(row("Lamp", 12000L)), table.rows());
    }

    @Test
    void monthsAreInOrderWhateverOrderTheSalesAreIn() {
        var table =
                Solution.salesTable(
                        List.of(
                                sale("Lamp", "2027-02", 2),
                                sale("Lamp", "2026-11", 11),
                                sale("Lamp", "2027-01", 1)));
        assertEquals(List.of("2026-11", "2027-01", "2027-02"), table.months());
        assertEquals(List.of(row("Lamp", 11L, 1L, 2L)), table.rows());
    }

    @Test
    void productsKeepTheOrderTheyFirstAppearIn() {
        var sales =
                Stream.of("Rug", "Lamp", "Rug", "Chair")
                        .map(product -> sale(product, "2027-01", 1))
                        .toList();
        var products = Solution.salesTable(sales).rows().stream().map(Solution.Row::product);
        assertEquals(List.of("Rug", "Lamp", "Chair"), products.toList());
    }

    @Test
    void noSalesGiveAnEmptyTable() {
        var empty = new Solution.SalesTable(List.of(), List.of());
        assertEquals(empty, Solution.salesTable(List.of()));
    }

    @Test
    void aProductCanHaveAnyName() {
        var table = Solution.salesTable(List.of(sale("constructor", "2027-01", 5)));
        assertEquals(List.of(row("constructor", 5L)), table.rows());
    }
}
