package com.example.theater;

import com.example.theater.TestTheater.Hall;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

/**
 * The first minutes of a ticket sale. Writes the logs and tables it leaves behind to the file in
 * DEBUGGERY_EVIDENCE_FILE. Its name doesn't end in Test, so it only runs when it's asked for.
 */
@SpringBootTest
@Import(TestTheater.class)
class RecordScenario {
  @Autowired BookingController website;
  @Autowired JdbcClient db;
  @Autowired TestClock clock;
  @Autowired Hall hall;
  @Autowired JsonMapper json;

  private int nextRequest = 301;

  record Table(String name, List<String> columns, List<List<Object>> rows) {}

  @Test
  void record() throws Exception {
    hall.empty();
    hall.addGiftCard("GC-1187", 50_00);
    hall.addGiftCard("GC-2210", 80_00);
    hall.addGiftCard("GC-2768", 30_00);
    hall.addGiftCard("GC-3054", 100_00);
    hall.addGiftCard("GC-3902", 96_00);
    hall.addGiftCard("GC-4471", 72_00);
    hall.addGiftCard("GC-6033", 200_00);

    var log = LogCapture.start(clock);
    book("10:00:04", "GC-2210", "C4", "C5");
    book("10:00:31", "GC-1187", "C5", "C6");
    book("10:01:10", "GC-1187", "D1", "D2");
    book("10:01:42", "GC-3054", "K1", "K2");
    book("10:02:05", "GC-3054", "J1", "J2");
    book("10:02:50", "GC-4471", "E3", "E4", "E5");
    book("10:03:12", "GC-2768", "E4");
    book("10:03:40", "GC-2768", "E6");
    book("10:05:02", "GC-3902", "D1", "D2", "D3", "D4");
    book("10:06:15", "GC-6033", "D4", "D5");
    book("10:06:50", "GC-6033", "F1", "F2");

    var evidence =
        Map.of(
            "logs", log.lines,
            "tables",
                List.of(
                    table("gift_cards", "code", "loaded_cents", "balance_cents"),
                    table("payments", "id", "request", "card", "amount_cents", "paid_at"),
                    table("bookings", "payment_id", "request", "seats", "booked_at")));
    Files.writeString(
        Path.of(System.getenv("DEBUGGERY_EVIDENCE_FILE")), json.writeValueAsString(evidence));
  }

  private void book(String time, String card, String... seats) {
    clock.moveTo("2026-12-11T" + time + "Z");
    website.book(new BookingRequest("R-" + nextRequest++, card, List.of(seats)));
  }

  private Table table(String name, String... columns) {
    var rows =
        db.sql("select %s from %s order by 1".formatted(String.join(", ", columns), name))
            .query((row, number) -> List.of(columns).stream().map(column -> read(row, column)).toList())
            .list();
    return new Table(name, List.of(columns), rows);
  }

  private static Object read(java.sql.ResultSet row, String column) {
    try {
      Object value = row.getObject(column);
      return value instanceof java.sql.Timestamp time ? time.toInstant().toString() : value;
    } catch (java.sql.SQLException e) {
      throw new IllegalStateException(e);
    }
  }
}
