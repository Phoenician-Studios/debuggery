package com.example.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class OrderServiceHiddenTest {
  @Autowired OrderService service;
  @Autowired OrderRepository orders;
  @Autowired StockRepository stock;

  @BeforeEach
  void freshShop() {
    orders.deleteAll();
    stock.deleteAll();
    stock.save(new Stock("MUG-01", 10, 1500));
  }

  @Test
  void aDeclinedCardGivesTheStockBack() {
    assertThrows(
        PaymentDeclinedException.class,
        () -> service.placeOrder("MUG-01", 3, "4000-0000-0000-0002"));

    assertEquals(10, stock.findById("MUG-01").orElseThrow().getAvailable());
  }

  @Test
  void aGoodCardPaysAndReservesStock() {
    ShopOrder order = service.placeOrder("MUG-01", 2, "4242-4242-4242-4242");

    assertEquals(ShopOrder.Status.PAID, orders.findById(order.getId()).orElseThrow().getStatus());
    assertEquals(3000, order.getTotalCents());
    assertEquals(8, stock.findById("MUG-01").orElseThrow().getAvailable());
  }
}
