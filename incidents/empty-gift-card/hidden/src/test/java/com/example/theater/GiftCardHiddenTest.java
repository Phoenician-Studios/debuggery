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
class GiftCardHiddenTest {
  @Autowired BookingController website;
  @Autowired BookingService bookings;
  @Autowired GiftCards giftCards;
  @Autowired Hall hall;

  final BookingRequest tooLate = new BookingRequest("R-2", "GC-2", List.of("A1", "A2"));

  @BeforeEach
  void sellSeatA1() {
    hall.empty();
    hall.addGiftCard("GC-1", 24_00);
    hall.addGiftCard("GC-2", 60_00);
    website.book(new BookingRequest("R-1", "GC-1", List.of("A1")));
  }

  @Test
  @DisplayName("when the seats are taken, the website leaves the gift card as it was")
  void website() {
    website.book(tooLate);
    assertThat(giftCards.balance("GC-2")).isEqualTo(60_00);
  }

  @Test
  @DisplayName("when the seats are taken, no payment is saved, not even for a moment")
  void noPayment() {
    try {
      bookings.book(tooLate);
    } catch (Exception e) {
      // How the caller hears about it is up to the fix.
    }
    assertThat(hall.count("payments")).isEqualTo(1);
    assertThat(giftCards.balance("GC-2")).isEqualTo(60_00);
  }
}
