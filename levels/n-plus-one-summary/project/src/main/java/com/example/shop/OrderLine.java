package com.example.shop;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class OrderLine {
  @Id @GeneratedValue private Long id;
  @ManyToOne private CustomerOrder order;
  private String product;
  private int quantity;
  private int priceCents;

  protected OrderLine() {}

  OrderLine(CustomerOrder order, String product, int quantity, int priceCents) {
    this.order = order;
    this.product = product;
    this.quantity = quantity;
    this.priceCents = priceCents;
  }

  public int getQuantity() {
    return quantity;
  }

  public int getPriceCents() {
    return priceCents;
  }
}
