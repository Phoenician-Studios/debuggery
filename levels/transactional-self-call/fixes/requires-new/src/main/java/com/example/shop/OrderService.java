package com.example.shop;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
  private final StockRepository stock;
  private final OrderRepository orders;
  private final PaymentGateway payments;

  public OrderService(StockRepository stock, OrderRepository orders, PaymentGateway payments) {
    this.stock = stock;
    this.orders = orders;
    this.payments = payments;
  }

  public ShopOrder placeOrder(String sku, int quantity, String cardNumber) {
    if (quantity < 1) throw new IllegalArgumentException("Quantity must be at least 1");
    return reserveAndCharge(sku, quantity, cardNumber);
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public ShopOrder reserveAndCharge(String sku, int quantity, String cardNumber) {
    Stock item = stock.findById(sku).orElseThrow();
    item.reserve(quantity);
    stock.save(item);

    ShopOrder order = orders.save(new ShopOrder(sku, quantity, item.getPriceCents() * quantity));
    payments.charge(cardNumber, order.getTotalCents());
    order.markPaid();
    return orders.save(order);
  }
}
