package com.example.shop;

import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderSummaryService {
  private final OrderRepository orders;
  private final OrderLineRepository lines;

  public OrderSummaryService(OrderRepository orders, OrderLineRepository lines) {
    this.orders = orders;
    this.lines = lines;
  }

  /** Backs GET /admin/orders/summary, the table on the warehouse dashboard. */
  @Transactional(readOnly = true)
  public List<OrderSummary> summaries() {
    List<CustomerOrder> all = orders.findAll();
    List<OrderSummary> summaries = new ArrayList<>();
    for (CustomerOrder order : all) {
      List<OrderLine> orderLines = lines.findByOrderId(order.getId());
      int totalCents = 0;
      for (OrderLine line : orderLines) {
        totalCents += line.getQuantity() * line.getPriceCents();
      }
      summaries.add(
          new OrderSummary(order.getId(), order.getCustomerName(), orderLines.size(), totalCents));
    }
    return summaries;
  }
}
