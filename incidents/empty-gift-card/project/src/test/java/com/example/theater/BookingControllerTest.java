package com.example.theater;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.theater.TestTheater.Hall;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@SpringBootTest
@Import(TestTheater.class)
class BookingControllerTest {
  @Autowired BookingController controller;
  @Autowired GiftCards giftCards;
  @Autowired SeatMap seatMap;
  @Autowired Hall hall;

  @BeforeEach
  void openTheDoors() {
    hall.empty();
    hall.addGiftCard("GC-1", 60_00);
    hall.addGiftCard("GC-2", 60_00);
  }

  int book(String card, String... seats) {
    return controller.book(new BookingRequest("R-1", card, List.of(seats))).getStatusCode().value();
  }

  @Test
  @DisplayName("a booking takes the money and the seats")
  void booking() {
    assertThat(book("GC-1", "A1", "A2")).isEqualTo(200);
    assertThat(giftCards.balance("GC-1")).isEqualTo(12_00);
    assertThat(seatMap.free().names()).hasSize(78).doesNotContain("A1", "A2");
    assertThat(hall.count("bookings")).isEqualTo(1);
  }

  @Test
  @DisplayName("a seat is only sold once")
  void taken() {
    book("GC-1", "A1");
    assertThat(book("GC-2", "A1")).isEqualTo(409);
    assertThat(hall.count("bookings")).isEqualTo(1);
  }

  @Test
  @DisplayName("a seat that isn't in the hall costs nothing")
  void unknownSeat() {
    assertThat(book("GC-1", "K1")).isEqualTo(400);
    assertThat(giftCards.balance("GC-1")).isEqualTo(60_00);
  }

  @Test
  @DisplayName("a card with too little money buys nothing")
  void notEnoughMoney() {
    assertThat(book("GC-1", "A1", "A2", "A3")).isEqualTo(402);
    assertThat(seatMap.free().names()).hasSize(80);
  }
}
