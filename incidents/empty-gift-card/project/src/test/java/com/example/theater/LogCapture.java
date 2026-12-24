package com.example.theater;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.AppenderBase;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.LoggerFactory;

/** Keeps what the theater logs, with the time on our own clock. */
class LogCapture extends AppenderBase<ILoggingEvent> {
  /** Getting from one line to the next takes a little time. */
  private static final int MS_PER_LINE = 6;

  record Line(String at, String level, String message, Map<String, Object> fields) {}

  final List<Line> lines = new ArrayList<>();
  private final TestClock clock;

  private LogCapture(TestClock clock) {
    this.clock = clock;
  }

  static LogCapture start(TestClock clock) {
    var capture = new LogCapture(clock);
    ((Logger) LoggerFactory.getLogger("com.example.theater")).addAppender(capture);
    capture.start();
    return capture;
  }

  @Override
  protected void append(ILoggingEvent event) {
    Map<String, Object> fields = new LinkedHashMap<>(event.getMDCPropertyMap());
    if (event.getKeyValuePairs() != null) {
      event.getKeyValuePairs().forEach(pair -> fields.put(pair.key, pair.value));
    }
    String level = event.getLevel().toString().toLowerCase();
    lines.add(new Line(clock.instant().toString(), level, event.getMessage(), fields));
    clock.pass(MS_PER_LINE);
  }
}
