package com.example.crm;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest
class CustomerSearchTest {
  @Autowired CustomerSearch search;
  @Autowired JdbcTemplate jdbc;

  @BeforeEach
  void customers() {
    jdbc.update("DELETE FROM customer");
    jdbc.update(
        "INSERT INTO customer (first_name, surname, email) VALUES (?, ?, ?)",
        "Siobhan", "O'Malley", "siobhan@example.test");
    jdbc.update(
        "INSERT INTO customer (first_name, surname, email) VALUES (?, ?, ?)",
        "Rafael", "Okafor", "rafael@example.test");
  }

  @Test
  void findsACustomerWhoseSurnameHasAnApostrophe() {
    List<Customer> found = search.bySurname("O'Malley");

    assertEquals(List.of("Siobhan"), found.stream().map(Customer::firstName).toList());
  }
}
