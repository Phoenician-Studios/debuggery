package com.example.shop;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Stock {
  @Id private String sku;
  private int available;
  private int priceCents;

  protected Stock() {}

  public Stock(String sku, int available, int priceCents) {
    this.sku = sku;
    this.available = available;
    this.priceCents = priceCents;
  }

  public void reserve(int quantity) {
    if (quantity > available) throw new OutOfStockException(sku);
    available -= quantity;
  }

  public String getSku() {
    return sku;
  }

  public int getAvailable() {
    return available;
  }

  public int getPriceCents() {
    return priceCents;
  }
}
