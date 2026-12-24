package com.example.theater;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** The free seats on the booking page. */
@RestController
public class SeatMap {
  /** An open booking page asks for the free seats this often. */
  static final int REFRESH_SECONDS = 60;

  private final JdbcClient db;

  public SeatMap(JdbcClient db) {
    this.db = db;
  }

  public record FreeSeats(List<String> names, int askAgainAfterSeconds) {}

  @GetMapping("/seats/free")
  public FreeSeats free() {
    List<String> names =
        db.sql("select name from seats where payment_id is null order by name")
            .query(String.class)
            .list();
    return new FreeSeats(names, REFRESH_SECONDS);
  }
}
