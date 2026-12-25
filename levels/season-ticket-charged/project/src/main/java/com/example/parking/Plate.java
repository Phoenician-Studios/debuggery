package com.example.parking;

import java.util.Locale;

/** A license plate. "KLM 482", "klm482" and "KLM-482" are the same plate. */
public final class Plate {
  private final String text;

  public Plate(String text) {
    this.text = text;
  }

  @Override
  public boolean equals(Object other) {
    return other instanceof Plate plate && normalized().equals(plate.normalized());
  }

  @Override
  public int hashCode() {
    // @probe hash "hash of this plate": text + " -> " + text.hashCode()
    return text.hashCode(); // @fault
  }

  @Override
  public String toString() {
    return text;
  }

  private String normalized() {
    return text.toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]", "");
  }
}
