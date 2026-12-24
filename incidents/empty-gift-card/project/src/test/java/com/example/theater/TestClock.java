package com.example.theater;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

/** A clock that only moves when it's told to. */
public class TestClock extends Clock {
  private Instant now = Instant.parse("2026-12-11T10:00:00Z");

  public void moveTo(String moment) {
    now = Instant.parse(moment);
  }

  public void pass(int milliseconds) {
    now = now.plusMillis(milliseconds);
  }

  @Override
  public Instant instant() {
    return now;
  }

  @Override
  public ZoneId getZone() {
    return ZoneOffset.UTC;
  }

  @Override
  public Clock withZone(ZoneId zone) {
    return this;
  }
}
