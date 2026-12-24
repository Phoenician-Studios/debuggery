package com.example.theater;

import java.sql.Timestamp;
import java.time.Clock;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Books seats, for the website and for the phone at the box office. */
@Service
public class BookingService {
  public static final int SEAT_CENTS = 24_00;

  private final GiftCards giftCards;
  private final SeatPlan seatPlan;
  private final JdbcClient db;
  private final Clock clock;

  public BookingService(GiftCards giftCards, SeatPlan seatPlan, JdbcClient db, Clock clock) {
    this.giftCards = giftCards;
    this.seatPlan = seatPlan;
    this.db = db;
    this.clock = clock;
  }

  /** Takes the money off the gift card and gives the seats to that payment. False if it's too late. */
  @Transactional
  public boolean book(BookingRequest request) {
    int paymentId = giftCards.pay(request, SEAT_CENTS * request.seats().size());
    try {
      seatPlan.give(request.seats(), paymentId);
    } catch (SeatsTakenException e) {
      return false;
    }
    db.sql("insert into bookings (payment_id, request, seats, booked_at) values (?, ?, ?, ?)")
        .params(
            paymentId,
            request.id(),
            String.join(", ", request.seats()),
            Timestamp.from(clock.instant()))
        .update();
    return true;
  }
}
