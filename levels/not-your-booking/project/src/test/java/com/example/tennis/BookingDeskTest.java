package com.example.tennis;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class BookingDeskTest {
  @Test
  void aMemberCancelsTheirOwnBooking() {
    BookingDesk desk = new BookingDesk();
    desk.add(new Booking(1, 1042L, "Court 3"));

    desk.cancel(1, 1042L);

    assertThat(desk.all()).isEmpty();
  }
}
