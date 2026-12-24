package com.example.parking;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/** The plates that are paid for this month. */
public class SeasonTickets {
  private final Set<Plate> plates = new HashSet<>();

  /** Takes the plate as the member typed it. */
  public void add(String typed) {
    plates.add(new Plate(typed.trim().toUpperCase(Locale.ROOT)));
  }

  public boolean covers(Plate plate) {
    return plates.contains(plate);
  }

  public int count() {
    return plates.size();
  }
}
