package com.example.parking;

/** Works out what a driver pays on the way out. */
public class Barrier {
  private static final int CENTS_PER_HOUR = 300;

  private final SeasonTickets seasonTickets;

  public Barrier(SeasonTickets seasonTickets) {
    this.seasonTickets = seasonTickets;
  }

  /** The camera reads plates in capitals, without spaces or dashes. */
  public int feeInCents(String readByCamera, int hours) {
    Plate plate = new Plate(readByCamera);
    boolean covered = seasonTickets.covers(plate);
    // @probe covered "has a season ticket": covered
    return covered ? 0 : hours * CENTS_PER_HOUR;
  }
}
