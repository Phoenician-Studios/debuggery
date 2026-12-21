package com.example.billing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class StatementServiceTest {
  @Autowired StatementService service;
  @Autowired CustomerRepository customers;

  Customer customer;

  @BeforeEach
  void aCustomerWithTwoInvoices() {
    customers.deleteAll();
    customer = new Customer("Ada Example");
    customer.addInvoice("INV-001", 12000);
    customer.addInvoice("INV-002", 4550);
    customers.save(customer);
  }

  @Test
  void theStatementListsEveryInvoice() {
    assertEquals(
        """
        Statement for Ada Example
        INV-001: $120.00
        INV-002: $45.50
        Total due: $165.50""",
        service.statementFor(customer.getId()));
  }
}
