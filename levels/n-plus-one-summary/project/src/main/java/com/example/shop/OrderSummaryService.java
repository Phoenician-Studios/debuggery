package com.example.shop;

import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderSummaryService {
  private final OrderRepository orders;

  public OrderSummaryService(OrderRepository orders) {
    this.orders = orders;
  }

  /** Backs GET /admin/orders/summary, the table on the warehouse dashboard. */
  @Transactional(readOnly = true)
  public List<OrderSummary> summaries() {
    List<CustomerOrder> all = orders.findAll(); // @fault
    // @probe loaded "queries so far": dev.debuggery.probe.DatabaseProbe.queryCount()
    List<OrderSummary> summaries = new ArrayList<>();
    for (CustomerOrder order : all) {
      int totalCents = 0;
      for (OrderLine line : order.getLines()) {
        totalCents += line.getQuantity() * line.getPriceCents();
      }
      summaries.add(
          new OrderSummary(
              order.getId(), order.getCustomerName(), order.getLines().size(), totalCents));
    }
    // @probe summarized "queries so far": dev.debuggery.probe.DatabaseProbe.queryCount()
    return summaries;
  }
}
