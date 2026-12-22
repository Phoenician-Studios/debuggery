package com.example.shop;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {
  @Query("select o from CustomerOrder o left join fetch o.lines")
  List<CustomerOrder> findAllWithLines();
}
