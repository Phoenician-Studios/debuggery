package com.example.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.persistence.EntityManagerFactory;
import java.util.List;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class OrderSummaryServiceTest {
  @Autowired OrderSummaryService service;
  @Autowired OrderRepository orders;
  @Autowired EntityManagerFactory entityManagerFactory;

  Statistics statistics;

  @BeforeEach
  void twentyOrders() {
    orders.deleteAll();
    for (int i = 1; i <= 20; i++) {
      CustomerOrder order = new CustomerOrder("Customer " + i);
      order.addLine("Mug", 2, 1500);
      order.addLine("Tea", 1, 800);
      orders.save(order);
    }
    statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
    statistics.clear();
  }

  @Test
  void theSummaryLoadsInAFixedNumberOfQueries() {
    List<OrderSummary> summaries = service.summaries();

    assertEquals(20, summaries.size());
    long queries = statistics.getPrepareStatementCount();
    assertTrue(queries <= 2, "expected at most 2 queries for 20 orders, but there were " + queries);
  }
}
