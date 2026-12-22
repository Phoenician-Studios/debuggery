package com.example.shop;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "orders")
public class ShopOrder {
  public enum Status {
    PENDING,
    PAID
  }

  @Id @GeneratedValue private Long id;
  private String sku;
  private int quantity;
  private int totalCents;

  @Enumerated(EnumType.STRING)
  private Status status = Status.PENDING;

  protected ShopOrder() {}

  public ShopOrder(String sku, int quantity, int totalCents) {
    this.sku = sku;
    this.quantity = quantity;
    this.totalCents = totalCents;
  }

  public void markPaid() {
    status = Status.PAID;
  }

  public Long getId() {
    return id;
  }

  public int getQuantity() {
    return quantity;
  }

  public int getTotalCents() {
    return totalCents;
  }

  public Status getStatus() {
    return status;
  }
}
