package com.example.shop;

import org.springframework.stereotype.Component;

/** Stands in for a card processor. Like real test cards, numbers ending in 0002 are declined. */
@Component
public class PaymentGateway {
  public void charge(String cardNumber, int amountCents) {
    if (cardNumber.endsWith("0002")) throw new PaymentDeclinedException();
  }
}
