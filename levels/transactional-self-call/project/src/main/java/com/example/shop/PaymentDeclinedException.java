package com.example.shop;

public class PaymentDeclinedException extends RuntimeException {
  public PaymentDeclinedException() {
    super("The card was declined");
  }
}
