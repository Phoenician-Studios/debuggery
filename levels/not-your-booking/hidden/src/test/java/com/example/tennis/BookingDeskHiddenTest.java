package com.example.tennis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class BookingDeskHiddenTest {
  private final BookingDesk desk = new BookingDesk();

  @ParameterizedTest
  @ValueSource(strings = {"97", "128", "5000", "3000000000"})
  void anyMemberCancelsTheirOwnBooking(String member) {
    desk.add(new Booking(1, Long.parseLong(member), "Court 3"));

    desk.cancel(1, Long.parseLong(member));

    assertThat(desk.all()).isEmpty();
  }

  @Test
  void nobodyCancelsSomeoneElsesBooking() {
    Booking booking = new Booking(1, 1042L, "Court 3");
    desk.add(booking);

    assertThatThrownBy(() -> desk.cancel(1, 1043L)).isInstanceOf(NotYourBookingException.class);
    assertThat(desk.all()).containsExactly(booking);
  }
}
