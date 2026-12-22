package com.example.crm;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest
class CustomerSearchHiddenTest {
  @Autowired CustomerSearch search;
  @Autowired JdbcTemplate jdbc;

  @BeforeEach
  void customers() {
    jdbc.update("DELETE FROM customer");
    insert("Luca", "D'Angelo");
    insert("Mira", "Okafor");
    insert("Ana", "Okafor");
    insert("Tom", "Lindqvist");
  }

  private void insert(String firstName, String surname) {
    jdbc.update(
        "INSERT INTO customer (first_name, surname, email) VALUES (?, ?, ?)",
        firstName, surname, firstName.toLowerCase() + "@example.test");
  }

  private List<String> firstNames(String surname) {
    return search.bySurname(surname).stream().map(Customer::firstName).toList();
  }

  @Test
  void anyApostropheSurnameIsFound() {
    assertEquals(List.of("Luca"), firstNames("D'Angelo"));
  }

  @Test
  void plainSurnamesStillWorkAndKeepTheirOrder() {
    assertEquals(List.of("Ana", "Mira"), firstNames("Okafor"));
  }

  @Test
  void anInjectedConditionMatchesNobody() {
    assertEquals(List.of(), firstNames("x' OR '1'='1"));
  }

  @Test
  void anInjectedCommentCannotWidenTheSearch() {
    assertEquals(List.of(), firstNames("Okafor' OR 1=1 --"));
  }

  @Test
  void anInjectedStatementDoesNotRun() {
    firstNames("x'; DELETE FROM customer; --");
    Integer remaining = jdbc.queryForObject("SELECT COUNT(*) FROM customer", Integer.class);
    assertTrue(remaining != null && remaining == 4, "customers were deleted: " + remaining);
  }
}
