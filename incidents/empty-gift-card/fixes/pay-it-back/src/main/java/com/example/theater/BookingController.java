package com.example.theater;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BookingController {
  private static final Logger log = LoggerFactory.getLogger(BookingController.class);

  private final BookingService bookings;
  private final GiftCards giftCards;

  public BookingController(BookingService bookings, GiftCards giftCards) {
    this.bookings = bookings;
    this.giftCards = giftCards;
  }

  @PostMapping("/bookings")
  public ResponseEntity<String> book(@RequestBody BookingRequest request) {
    try (var inEveryLogLine = MDC.putCloseable("request", request.id())) {
      return answer(request);
    }
  }

  private ResponseEntity<String> answer(BookingRequest request) {
    log.atInfo()
        .addKeyValue("card", request.giftCard())
        .addKeyValue("seats", String.join(", ", request.seats()))
        .log("booking asked for");
    try {
      bookings.book(request);
      log.info("booking made");
      return ResponseEntity.ok("Enjoy the show!");
    } catch (SeatsTakenException e) {
      giftCards.giveBack(request, BookingService.SEAT_CENTS * request.seats().size());
      return failed("seats taken", HttpStatus.CONFLICT, "Somebody just took those seats.");
    } catch (UnknownSeatException e) {
      return failed("no such seat", HttpStatus.BAD_REQUEST, "We don't have that seat any more.");
    } catch (NotEnoughMoneyException e) {
      return failed("not enough money", HttpStatus.PAYMENT_REQUIRED, "Your card has too little.");
    }
  }

  private ResponseEntity<String> failed(String reason, HttpStatus status, String message) {
    log.atWarn().addKeyValue("reason", reason).log("booking failed");
    return ResponseEntity.status(status).body(message + " You haven't paid anything.");
  }
}
