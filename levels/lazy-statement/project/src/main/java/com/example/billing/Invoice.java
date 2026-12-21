package com.example.billing;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class Invoice {
  @Id @GeneratedValue private Long id;
  @ManyToOne private Customer customer;
  private String number;
  private int amountCents;

  protected Invoice() {}

  Invoice(Customer customer, String number, int amountCents) {
    this.customer = customer;
    this.number = number;
    this.amountCents = amountCents;
  }

  public String getNumber() {
    return number;
  }

  public int getAmountCents() {
    return amountCents;
  }
}
