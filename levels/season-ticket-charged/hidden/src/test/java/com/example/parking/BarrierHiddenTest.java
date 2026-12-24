package com.example.parking;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class BarrierHiddenTest {
  private final SeasonTickets seasonTickets = new SeasonTickets();
  private final Barrier barrier = new Barrier(seasonTickets);

  @Test
  void spacesAndDashesDoNotMatter() {
    seasonTickets.add("KLM 482");
    seasonTickets.add("bxr-771");

    assertThat(barrier.feeInCents("KLM482", 2)).isZero();
    assertThat(barrier.feeInCents("BXR771", 2)).isZero();
  }

  @Test
  void otherDriversPayByTheHour() {
    seasonTickets.add("KLM482");

    assertThat(barrier.feeInCents("KLM483", 2)).isEqualTo(600);
  }

  @Test
  void aPlateThatWasAddedTwiceCountsOnce() {
    seasonTickets.add("KLM 482");
    seasonTickets.add("klm482");

    assertThat(seasonTickets.count()).isEqualTo(1);
  }
}
