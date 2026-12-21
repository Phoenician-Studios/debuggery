package com.example.billing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import org.hibernate.Hibernate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class StatementServiceHiddenTest {
  @Autowired StatementService service;
  @Autowired CustomerRepository customers;

  @BeforeEach
  void clean() {
    customers.deleteAll();
  }

  @Test
  void aCustomerWithNoInvoicesOwesNothing() {
    Customer customer = customers.save(new Customer("New Customer"));

    assertEquals(
        "Statement for New Customer\nTotal due: $0.00", service.statementFor(customer.getId()));
  }

  @Test
  void loadingACustomerElsewhereDoesNotLoadEveryInvoice() {
    Customer saved = new Customer("Busy Customer");
    for (int i = 1; i <= 3; i++) saved.addInvoice("INV-00" + i, 1000);
    customers.save(saved);

    Customer loaded = customers.findById(saved.getId()).orElseThrow();

    assertFalse(
        Hibernate.isInitialized(loaded.getInvoices()),
        "a plain findById should not drag in every invoice the customer ever had");
  }
}
