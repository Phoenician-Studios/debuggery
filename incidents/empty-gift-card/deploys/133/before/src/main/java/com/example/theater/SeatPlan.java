package com.example.theater;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Who sits where. A seat is taken once it has a payment. */
@Component
public class SeatPlan {
  private final JdbcClient db;

  public SeatPlan(JdbcClient db) {
    this.db = db;
  }

  /** Gives the seats to whoever made this payment: all of them, or none. */
  public void give(List<String> seats, int paymentId) throws SeatsTakenException {
    List<String> free =
        db.sql("select name from seats where name in (:seats) and payment_id is null for update")
            .param("seats", seats)
            .query(String.class)
            .list();
    if (free.size() < seats.size()) throw new SeatsTakenException(seats);

    db.sql("update seats set payment_id = :payment where name in (:seats)")
        .param("payment", paymentId)
        .param("seats", seats)
        .update();
  }
}
