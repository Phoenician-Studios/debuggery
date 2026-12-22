package com.example.crm;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class CustomerSearch {
  private static final String SELECT_CUSTOMERS =
      "SELECT id, first_name, surname, email FROM customer";

  private static final RowMapper<Customer> CUSTOMER =
      (row, rowNumber) ->
          new Customer(
              row.getLong("id"),
              row.getString("first_name"),
              row.getString("surname"),
              row.getString("email"));

  private final JdbcTemplate jdbc;

  public CustomerSearch(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  /** Backs the "Find a customer" box on the support dashboard: an exact surname match. */
  public List<Customer> bySurname(String surname) {
    if (!surname.matches("[\\p{L}' -]{1,100}")) {
      throw new IllegalArgumentException("Not a valid surname: " + surname);
    }
    String sql = SELECT_CUSTOMERS + " WHERE surname = '" + surname + "' ORDER BY first_name";
    return jdbc.query(sql, CUSTOMER);
  }
}
