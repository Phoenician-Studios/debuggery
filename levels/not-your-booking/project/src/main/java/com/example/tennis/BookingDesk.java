package com.example.tennis;

import java.util.ArrayList;
import java.util.List;

/** Court bookings, as the members' page shows them. */
public class BookingDesk {
  private final List<Booking> bookings = new ArrayList<>();

  public void add(Booking booking) {
    bookings.add(booking);
  }

  public List<Booking> all() {
    return List.copyOf(bookings);
  }

  /** Cancels a booking. Members can only cancel their own. */
  public void cancel(long bookingId, Long memberId) {
    Booking booking = find(bookingId);
    // @probe members "member who booked, member who cancels": booking.memberId() + ", " + memberId
    boolean isTheirs = booking.memberId() == memberId; // @fault
    // @probe theirs "isTheirs": isTheirs
    if (!isTheirs) {
      throw new NotYourBookingException();
    }
    bookings.remove(booking);
  }

  private Booking find(long bookingId) {
    return bookings.stream().filter(booking -> booking.id() == bookingId).findFirst().orElseThrow();
  }
}
