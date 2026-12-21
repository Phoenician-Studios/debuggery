package com.example.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.persistence.EntityManagerFactory;
import java.util.Comparator;
import java.util.List;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class OrderSummaryServiceHiddenTest {
  @Autowired OrderSummaryService service;
  @Autowired OrderRepository orders;
  @Autowired EntityManagerFactory entityManagerFactory;

  @BeforeEach
  void clean() {
    orders.deleteAll();
  }

  @Test
  void ordersWithNoLinesStillShowUpOnce() {
    CustomerOrder empty = orders.save(new CustomerOrder("Quiet customer"));
    CustomerOrder busy = new CustomerOrder("Busy customer");
    busy.addLine("Mug", 3, 1500);
    busy.addLine("Tea", 2, 800);
    busy.addLine("Spoon", 1, 300);
    orders.save(busy);

    List<OrderSummary> summaries =
        service.summaries().stream().sorted(Comparator.comparing(OrderSummary::orderId)).toList();

    assertEquals(
        List.of(
            new OrderSummary(empty.getId(), "Quiet customer", 0, 0),
            new OrderSummary(busy.getId(), "Busy customer", 3, 6400)),
        summaries);
  }

  @Test
  void fiftyOrdersStillTakeAFixedNumberOfQueries() {
    for (int i = 1; i <= 50; i++) {
      CustomerOrder order = new CustomerOrder("Customer " + i);
      order.addLine("Mug", 1, 1500);
      orders.save(order);
    }
    Statistics statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
    statistics.clear();

    assertEquals(50, service.summaries().size());
    assertTrue(statistics.getPrepareStatementCount() <= 2);
  }
}
