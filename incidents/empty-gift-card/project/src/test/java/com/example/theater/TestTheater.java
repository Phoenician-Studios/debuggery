package com.example.theater;

import java.util.List;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;

/** The theater with an empty hall and a clock we control. */
@TestConfiguration
public class TestTheater {
  @Bean
  @Primary
  TestClock testClock() {
    return new TestClock();
  }

  @Bean
  Hall hall(JdbcClient db) {
    return new Hall(db);
  }

  /** Sets up the hall and its gift cards, and looks at what a booking left behind. */
  public record Hall(JdbcClient db) {
    /** Rows A to J with eight seats each, and nothing sold. */
    public void empty() {
      for (String table : List.of("bookings", "seats", "payments", "gift_cards")) {
        db.sql("delete from " + table).update();
      }
      for (char row = 'A'; row <= 'J'; row++) {
        for (int number = 1; number <= 8; number++) {
          db.sql("insert into seats (name) values (?)").param("" + row + number).update();
        }
      }
    }

    public void addGiftCard(String code, int cents) {
      db.sql("insert into gift_cards values (?, ?, ?)").params(code, cents, cents).update();
    }

    public int count(String table) {
      return db.sql("select count(*) from " + table).query(Integer.class).single();
    }
  }
}
