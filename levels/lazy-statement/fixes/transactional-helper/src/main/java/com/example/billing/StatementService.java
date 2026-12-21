package com.example.billing;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StatementService {
  private final CustomerRepository customers;

  public StatementService(CustomerRepository customers) {
    this.customers = customers;
  }

  /** The monthly statement emailed to each customer. */
  public String statementFor(long customerId) {
    Customer customer = customers.findById(customerId).orElseThrow();
    return render(customer);
  }

  @Transactional(readOnly = true)
  String render(Customer customer) {
    StringBuilder statement = new StringBuilder("Statement for ").append(customer.getName());
    int totalCents = 0;
    for (Invoice invoice : customer.getInvoices()) {
      statement.append('\n').append(invoice.getNumber()).append(": ").append(money(invoice.getAmountCents()));
      totalCents += invoice.getAmountCents();
    }
    return statement.append("\nTotal due: ").append(money(totalCents)).toString();
  }

  private static String money(int cents) {
    return String.format("$%d.%02d", cents / 100, cents % 100);
  }
}
