package com.example.billing;

import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
  @EntityGraph(attributePaths = "invoices")
  Optional<Customer> findWithInvoicesById(Long id);
}
