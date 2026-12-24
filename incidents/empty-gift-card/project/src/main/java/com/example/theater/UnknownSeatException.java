package com.example.theater;

/** The booking page asked for a seat that isn't in the hall. */
public class UnknownSeatException extends IllegalArgumentException {
  public UnknownSeatException(String seat) {
    super("There's no seat " + seat);
  }
}
