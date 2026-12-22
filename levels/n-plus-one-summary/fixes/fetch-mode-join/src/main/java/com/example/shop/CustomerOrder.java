package com.example.shop;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class CustomerOrder {
  @Id @GeneratedValue private Long id;
  private String customerName;

  @Fetch(FetchMode.JOIN)
  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
  private List<OrderLine> lines = new ArrayList<>();

  protected CustomerOrder() {}

  public CustomerOrder(String customerName) {
    this.customerName = customerName;
  }

  public void addLine(String product, int quantity, int priceCents) {
    lines.add(new OrderLine(this, product, quantity, priceCents));
  }

  public Long getId() {
    return id;
  }

  public String getCustomerName() {
    return customerName;
  }

  public List<OrderLine> getLines() {
    return lines;
  }
}
