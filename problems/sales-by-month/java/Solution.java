import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

class Solution {
    record Sale(String product, String month, long cents) {}

    record Row(String product, List<Long> amounts) {}

    record SalesTable(List<String> months, List<Row> rows) {}

    static SalesTable salesTable(List<Sale> sales) {
        var months = sales.stream().map(Sale::month).distinct().sorted().toList();

        var byProduct = new LinkedHashMap<String, Map<String, Long>>();
        for (var sale : sales) {
            byProduct
                    .computeIfAbsent(sale.product(), product -> new HashMap<>())
                    .merge(sale.month(), sale.cents(), Long::sum);
        }

        var rows = new ArrayList<Row>();
        byProduct.forEach(
                (product, byMonth) -> {
                    var amounts = months.stream().map(month -> byMonth.getOrDefault(month, 0L));
                    rows.add(new Row(product, amounts.toList()));
                });
        return new SalesTable(months, rows);
    }
}
