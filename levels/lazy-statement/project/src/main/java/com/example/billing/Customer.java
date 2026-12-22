package com.example.billing;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Customer {
  @Id @GeneratedValue private Long id;
  private String name;

  @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL)
  @OrderBy("number")
  private List<Invoice> invoices = new ArrayList<>();

  protected Customer() {}

  public Customer(String name) {
    this.name = name;
  }

  public void addInvoice(String number, int amountCents) {
    invoices.add(new Invoice(this, number, amountCents));
  }

  public Long getId() {
    return id;
  }

  public String getName() {
    return name;
  }

  public List<Invoice> getInvoices() {
    return invoices;
  }
}
