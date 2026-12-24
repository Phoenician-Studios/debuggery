package com.example.tennis;

public class NotYourBookingException extends RuntimeException {
  public NotYourBookingException() {
    super("This booking belongs to someone else");
  }
}
