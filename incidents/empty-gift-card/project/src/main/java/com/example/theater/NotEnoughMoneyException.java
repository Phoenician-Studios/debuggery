package com.example.theater;

public class NotEnoughMoneyException extends IllegalStateException {
  public NotEnoughMoneyException(int balanceCents) {
    super("Only %d cents left".formatted(balanceCents));
  }
}
