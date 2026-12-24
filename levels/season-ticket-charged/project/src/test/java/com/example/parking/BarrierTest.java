package com.example.parking;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class BarrierTest {
  private final SeasonTickets seasonTickets = new SeasonTickets();
  private final Barrier barrier = new Barrier(seasonTickets);

  @Test
  void aSeasonTicketCoversThePlateHoweverItWasTyped() {
    seasonTickets.add("klm482");

    assertThat(barrier.feeInCents("KLM482", 3)).isZero();
  }
}
