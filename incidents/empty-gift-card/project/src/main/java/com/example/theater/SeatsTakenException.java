package com.example.theater;

import java.util.List;

/** Somebody else was faster. It's normal, so whoever books has to deal with it. */
public class SeatsTakenException extends Exception {
  public SeatsTakenException(List<String> seats) {
    super("Already taken: " + String.join(", ", seats));
  }
}
